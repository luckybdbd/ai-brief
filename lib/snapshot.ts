import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { REFRESH_INTERVAL_MINUTES } from "./config";
import { PUBLIC_ANALYSES, PUBLIC_ITEMS } from "./public-sources";
import { SAMPLE_ANALYSES, SAMPLE_ITEMS } from "./sample-data";
import { analyzePost, summarizePost } from "./summarize";
import type { FeedSnapshot } from "./types";
import { fetchLivePosts, readBearerToken } from "./x-client";

const DATA_DIR = path.join(process.cwd(), "data");
const FEED_PATH = path.join(DATA_DIR, "feed.json");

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
    const raw = await readFile(FEED_PATH, "utf8");
    return JSON.parse(raw) as FeedSnapshot;
  } catch {
    return null;
  }
}

export async function writeSnapshot(snapshot: FeedSnapshot): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(FEED_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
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
    const liveItems = posts.map(summarizePost);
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

export async function getFeedSnapshot(): Promise<FeedSnapshot> {
  const current = state();
  startRefreshLoop();

  if (current.snapshot && isFresh(current.snapshot, Date.now())) {
    return current.snapshot;
  }

  if (!current.refreshing) {
    current.refreshing = (async () => {
      const stored = await readStoredSnapshot();
      if (stored && isFresh(stored, Date.now()) && !readBearerToken()) {
        current.snapshot = stored;
        return stored;
      }
      const next = await refreshSnapshot();
      current.snapshot = next;
      return next;
    })().finally(() => {
      current.refreshing = undefined;
    });
  }

  return current.refreshing;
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
