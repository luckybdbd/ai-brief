import { TOPICS, WATCH_ACCOUNTS } from "./config";
import { isSubstantivePost, usefulPoints } from "./quality";
import type { Analysis, FeedItem, TopicId } from "./types";
import type { XPost } from "./x-client";

const TOPIC_KEYWORDS: Record<TopicId, string[]> = {
  pcb: ["pcb", "printed circuit", "电路板", "线路板"],
  cpo: ["cpo", "co-packaged", "copackaged", "共封装", "光模块", "optics", "photonic"],
  semiconductor: ["semiconductor", "foundry", "半导体", "晶圆", "tsmc", "asml"],
  chip: ["chip", "gpu", "cpu", "芯片", "nvidia", "hbm"],
  robotics: ["robot", "robotics", "humanoid", "机器人", "optimus"],
  ai: ["ai", "llm", "model", "人工智能", "大模型"],
};

function detectTopics(text: string): TopicId[] {
  const haystack = text.toLowerCase();
  const matched = TOPICS.map((topic) => topic.id).filter((id) =>
    TOPIC_KEYWORDS[id].some((keyword) => haystack.includes(keyword)),
  );
  return matched.length > 0 ? matched : ["ai"];
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[。！？.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trim()}…`;
}

function isWatched(username: string): boolean {
  return WATCH_ACCOUNTS.some((account) => account.handle.toLowerCase() === username.toLowerCase());
}

function isHighValue(post: XPost, topics: TopicId[]): boolean {
  const engagement = post.likeCount + post.retweetCount * 2 + post.replyCount;
  const watched = isWatched(post.username);
  const topical = topics.some((topic) => topic !== "ai");
  return (watched && (engagement >= 200 || post.text.length >= 180)) || (topical && engagement >= 500);
}

export function summarizePost(post: XPost): FeedItem | null {
  if (!isSubstantivePost(post.text)) return null;

  const sentences = splitSentences(post.text);
  const topics = detectTopics(post.text);
  const highValue = isHighValue(post, topics);
  const summary = clip(sentences[0] ?? post.text, 140);
  const points = usefulPoints(post.text, summary).map((sentence) => clip(sentence, 180));

  return {
    id: `x-${post.id}`,
    kind: "x",
    sample: false,
    highValue,
    title: clip(`${post.name}：${summary}`, 80),
    summary,
    points,
    topics,
    sourceId: post.username.toLowerCase(),
    sourceName: post.name,
    sourceHandle: post.username,
    publishedAt: post.createdAt,
    url: post.url,
    originalText: post.text,
    analysisId: highValue ? `analysis-x-${post.id}` : undefined,
  };
}

export function analyzePost(item: FeedItem): Analysis | null {
  if (!item.highValue || !item.analysisId || !item.originalText) return null;

  return {
    id: item.analysisId,
    itemId: item.id,
    sample: false,
    placeholder: false,
    title: `深度分析：${item.title}`,
    dek: "以下分析只根据该条公开帖文的原文整理，不补充帖文未写出的事实。",
    sourceName: item.sourceHandle ? `@${item.sourceHandle}` : item.sourceName,
    sourceUrl: item.url,
    publishedAt: item.publishedAt,
    verifiedFacts: [
      `来源账号：${item.sourceName}${item.sourceHandle ? ` (@${item.sourceHandle})` : ""}`,
      `发布时间：${item.publishedAt}`,
      `原文链接：${item.url ?? "无"}`,
    ],
    caveats: [
      "帖文内容是作者当时的公开发言，不等于独立核实后的产业事实。",
      "本页不引入非官方镜像，也不改写原文未出现的引语。",
    ],
    sections: [
      {
        heading: "原文",
        body: item.originalText,
      },
      {
        heading: "摘要",
        body: item.summary,
      },
      {
        heading: "抽出的要点",
        body: item.points.length > 0 ? item.points.join(" ") : "原文没有更多可单独列出的要点。",
      },
      {
        heading: "为何标为高价值",
        body: "该条来自关注账号或主题检索，且文本长度或公开互动达到本站的高价值阈值。阈值只用于排序，不代表内容正确。",
      },
    ],
  };
}
