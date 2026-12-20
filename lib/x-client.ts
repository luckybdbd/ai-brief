import { TOPIC_QUERY, WATCH_ACCOUNTS } from "./config";

const X_API_BASE = "https://api.x.com/2";

export interface XPost {
  id: string;
  text: string;
  createdAt: string;
  authorId: string;
  username: string;
  name: string;
  likeCount: number;
  retweetCount: number;
  replyCount: number;
  url: string;
}

interface XApiUser {
  id: string;
  name: string;
  username: string;
}

interface XApiTweet {
  id: string;
  text: string;
  created_at?: string;
  author_id?: string;
  public_metrics?: {
    like_count?: number;
    retweet_count?: number;
    reply_count?: number;
  };
}

interface XApiResponse {
  data?: XApiTweet[];
  includes?: { users?: XApiUser[] };
  errors?: { detail?: string; title?: string }[];
}

export function readBearerToken(): string {
  return process.env.X_BEARER_TOKEN?.trim() ?? "";
}

async function xGet(path: string, token: string, params: Record<string, string>): Promise<XApiResponse> {
  const url = new URL(`${X_API_BASE}${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`X API ${path} failed with HTTP ${response.status}`);
  }

  return (await response.json()) as XApiResponse;
}

function mapPosts(payload: XApiResponse): XPost[] {
  const users = new Map((payload.includes?.users ?? []).map((user) => [user.id, user]));
  return (payload.data ?? []).map((tweet) => {
    const user = tweet.author_id ? users.get(tweet.author_id) : undefined;
    const username = user?.username ?? "unknown";
    return {
      id: tweet.id,
      text: tweet.text,
      createdAt: tweet.created_at ?? new Date().toISOString(),
      authorId: tweet.author_id ?? "",
      username,
      name: user?.name ?? username,
      likeCount: tweet.public_metrics?.like_count ?? 0,
      retweetCount: tweet.public_metrics?.retweet_count ?? 0,
      replyCount: tweet.public_metrics?.reply_count ?? 0,
      url: `https://x.com/${username}/status/${tweet.id}`,
    };
  });
}

async function lookupUserId(handle: string, token: string): Promise<string | null> {
  const url = new URL(`${X_API_BASE}/users/by/username/${encodeURIComponent(handle)}`);
  url.searchParams.set("user.fields", "id,name,username");
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`X API /users/by/username failed with HTTP ${response.status}`);
  }
  const payload = (await response.json()) as { data?: { id?: string } };
  return payload.data?.id ?? null;
}

async function fetchUserPosts(userId: string, token: string): Promise<XPost[]> {
  const payload = await xGet(`/users/${encodeURIComponent(userId)}/tweets`, token, {
    max_results: "20",
    exclude: "retweets,replies",
    "tweet.fields": "created_at,public_metrics,author_id",
    expansions: "author_id",
    "user.fields": "name,username",
  });
  return mapPosts(payload);
}

async function fetchTopicPosts(token: string): Promise<XPost[]> {
  const payload = await xGet("/tweets/search/recent", token, {
    query: TOPIC_QUERY,
    max_results: "20",
    "tweet.fields": "created_at,public_metrics,author_id",
    expansions: "author_id",
    "user.fields": "name,username",
  });
  return mapPosts(payload);
}

export async function fetchLivePosts(token: string): Promise<XPost[]> {
  const collected: XPost[] = [];

  for (const account of WATCH_ACCOUNTS) {
    const userId = await lookupUserId(account.handle, token);
    if (!userId) continue;
    const posts = await fetchUserPosts(userId, token);
    collected.push(...posts);
  }

  collected.push(...(await fetchTopicPosts(token)));

  const unique = new Map<string, XPost>();
  for (const post of collected) {
    unique.set(post.id, post);
  }
  return [...unique.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
