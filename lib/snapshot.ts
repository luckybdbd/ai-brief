import { readFile } from "node:fs/promises";
import path from "node:path";
import { REFRESH_INTERVAL_MINUTES } from "./config";
import { sql } from "./db";
import { PUBLIC_ANALYSES, PUBLIC_ITEMS } from "./public-sources";
import { SAMPLE_ANALYSES, SAMPLE_ITEMS } from "./sample-data";
import { isSubstantivePost } from "./quality";
import type { FeedSnapshot } from "./types";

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
  const stored = await readStoredSnapshot();
  if (stored) return stored;
  return buildSampleSnapshot(now);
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
  if (current.snapshot) return withCurrentInterval(current.snapshot);

  const stored = (await readStoredSnapshot()) ?? buildSampleSnapshot();
  current.snapshot = stored;
  return withCurrentInterval(stored);
}

export function startRefreshLoop(): void {
  // Automatic X refresh is paused. Page views only read the last stored snapshot.
}
