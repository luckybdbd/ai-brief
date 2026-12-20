import { readFile } from "node:fs/promises";
import path from "node:path";
import { REFRESH_INTERVAL_MINUTES } from "./config";
import { sql } from "./db";
import { PUBLIC_ANALYSES, PUBLIC_ITEMS } from "./public-sources";
import { SAMPLE_ANALYSES, SAMPLE_ITEMS } from "./sample-data";
import { isSubstantivePost } from "./quality";
import { analyzePost, summarizePost } from "./summarize";
import type { FeedSnapshot } from "./types";
import { fetchLivePosts, readBearerToken } from "./x-client";

const FEED_PATH = path.join(process.cwd(), "data", "feed.json");
const SNAPSHOT_ID = "latest";

export function waitingMessage(): string {
  return "实时抓取正在等待 X API 密钥。当前页面展示带标记的示例条目，以及可公开核对的文章。";
}

export function buildSampleSnapshot(now = new Date()): FeedSnapshot {
  const iso = now.toISOString();
  return {
    generatedAt: iso,
    lastUpdated: iso,
    refreshIntervalMinutes: REFRESH_INTERVAL_MINUTES,
    liveFetch: "waiting_for_key",
    liveFetchMessage: waitingMessage(),
    sampleMode: true,
    items: [...PUBLIC_ITEMS, ...SAMPLE_ITEMS],
    analyses: [...PUBLIC_ANALYSES, ...SAMPLE_ANALYSES],
  };
}

export async function readStoredSnapshot(): Promise<FeedSnapshot | null> {
  try {
    const rows = await sql<{ payload: FeedSnapshot | string }>(
      "select payload from feed_snapshots where id = $1",
      [SNAPSHOT_ID],
    );
    const payload = rows[0]?.payload;
    if (typeof payload === "string") return JSON.parse(payload) as FeedSnapshot;
    if (payload) return payload;
  } catch {
    // Fall through to the committed seed file when the database is unavailable.
  }

  try {
    const raw = await readFile(FEED_PATH, "utf8");
    return JSON.parse(raw) as FeedSnapshot;
  } catch {
    return null;
  }
}

export async function writeSnapshot(snapshot: FeedSnapshot): Promise<void> {
  await sql(
    `insert into feed_snapshots (id, payload, updated_at)
     values ($1, $2::jsonb, now())
     on conflict (id) do update set payload = excluded.payload, updated_at = now()`,
    [SNAPSHOT_ID, JSON.stringify(snapshot)],
  );
}

export async function refreshSnapshot(now = new Date()): Promise<FeedSnapshot> {
  const token = readBearerToken();
  if (!token) {
    const snapshot = buildSampleSnapshot(now);
    await writeSnapshot(snapshot).catch(() => undefined);
    return snapshot;
  }

  try {
    const posts = await fetchLivePosts(token);
    const liveItems = posts.map(summarizePost).filter((item) => item !== null);
    const liveAnalyses = liveItems.map(analyzePost).filter((item) => item !== null);
    const iso = now.toISOString();
    const snapshot: FeedSnapshot = {
      generatedAt: iso,
      lastUpdated: iso,
      refreshIntervalMinutes: REFRESH_INTERVAL_MINUTES,
      liveFetch: "live",
      liveFetchMessage: "已使用官方 X API 读取公开帖文。",
      sampleMode: false,
      items: [...liveItems, ...PUBLIC_ITEMS],
      analyses: [...liveAnalyses, ...PUBLIC_ANALYSES],
    };
    await writeSnapshot(snapshot).catch(() => undefined);
    return snapshot;
  } catch (error) {
    const fallback = (await readStoredSnapshot()) ?? buildSampleSnapshot(now);
    const iso = now.toISOString();
    return {
      ...fallback,
      lastUpdated: iso,
      liveFetch: "error",
      liveFetchMessage:
        error instanceof Error
          ? `官方 X API 读取失败：${error.message}。页面继续展示最近一次可用数据。`
          : "官方 X API 读取失败。页面继续展示最近一次可用数据。",
    };
  }
}

type CacheState = {
  snapshot?: FeedSnapshot;
  refreshing?: Promise<FeedSnapshot>;
  timerStarted?: boolean;
};

const cache = globalThis as typeof globalThis & { aiBriefCache?: CacheState };

function state(): CacheState {
  cache.aiBriefCache ??= {};
  return cache.aiBriefCache;
}

function isFresh(snapshot: FeedSnapshot, now: number): boolean {
  const updated = Date.parse(snapshot.lastUpdated);
  return Number.isFinite(updated) && now - updated < REFRESH_INTERVAL_MINUTES * 60 * 1000;
}

function keepItem(item: FeedSnapshot["items"][number]): boolean {
  if (item.kind !== "x") return true;
  return isSubstantivePost(item.originalText ?? item.summary);
}

function withCurrentInterval(snapshot: FeedSnapshot): FeedSnapshot {
  const items = snapshot.items.filter(keepItem);
  const keptIds = new Set(items.map((item) => item.id));
  return {
    ...snapshot,
    refreshIntervalMinutes: REFRESH_INTERVAL_MINUTES,
    items,
    analyses: snapshot.analyses.filter((analysis) => keptIds.has(analysis.itemId) || analysis.sample || !analysis.itemId.startsWith("x-")),
  };
}

export async function getFeedSnapshot(): Promise<FeedSnapshot> {
  const current = state();
  startRefreshLoop();

  if (current.snapshot && isFresh(current.snapshot, Date.now())) {
    return withCurrentInterval(current.snapshot);
  }

  if (!current.refreshing) {
    current.refreshing = (async () => {
      const stored = await readStoredSnapshot();
      if (stored && isFresh(stored, Date.now()) && !readBearerToken()) {
        current.snapshot = stored;
        return withCurrentInterval(stored);
      }
      const next = await refreshSnapshot();
      current.snapshot = next;
      return next;
    })().finally(() => {
      current.refreshing = undefined;
    });
  }

  return withCurrentInterval(await current.refreshing);
}

export function startRefreshLoop(): void {
  const current = state();
  if (current.timerStarted) return;
  current.timerStarted = true;
  setInterval(() => {
    void refreshSnapshot().then((snapshot) => {
      current.snapshot = snapshot;
    });
  }, REFRESH_INTERVAL_MINUTES * 60 * 1000).unref?.();
}
