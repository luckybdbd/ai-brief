"use client";

import { useEffect, useMemo, useState } from "react";
import { TOPICS } from "@/lib/config";
import { formatShanghaiTime, topicLabel } from "@/lib/format";
import type { FeedItem, FeedSnapshot, SourceKind, TopicId } from "@/lib/types";

const SOURCE_FILTERS: { id: "all" | SourceKind; label: string }[] = [
  { id: "all", label: "全部来源" },
  { id: "sample", label: "示例数据" },
  { id: "public", label: "公开文章" },
  { id: "x", label: "X" },
];

export function FeedApp({ initial }: { initial: FeedSnapshot }) {
  const [snapshot, setSnapshot] = useState(initial);
  const [topic, setTopic] = useState<"all" | TopicId>("all");
  const [source, setSource] = useState<"all" | SourceKind>("all");

  useEffect(() => {
    const timer = window.setInterval(() => {
      void fetch("/api/feed", { cache: "no-store" })
        .then((response) => response.json())
        .then((data: FeedSnapshot) => setSnapshot(data))
        .catch(() => undefined);
    }, snapshot.refreshIntervalMinutes * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [snapshot.refreshIntervalMinutes]);

  const items = useMemo(() => {
    return snapshot.items.filter((item) => {
      const topicOk = topic === "all" || item.topics.includes(topic);
      const sourceOk = source === "all" || item.kind === source;
      return topicOk && sourceOk;
    });
  }, [snapshot.items, topic, source]);

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="/">
            AI 资讯研读
          </a>
          <div className="meta">
            最近更新：{formatShanghaiTime(snapshot.lastUpdated)}（北京时间） · 每 6 小时刷新
          </div>
        </div>
      </header>

      <main className="wrap">
        {snapshot.sampleMode ? (
          <div className="banner sample" data-testid="sample-banner">
            <strong>示例数据</strong>
            当前列表中带“示例”标记的卡片不是真实帖文，也不引用任何账号原话。它们只用于展示摘要、筛选和分析页格式。
          </div>
        ) : null}

        {snapshot.liveFetch !== "live" ? (
          <div className="banner wait" data-testid="waiting-banner">
            <strong>实时抓取等待 X API 密钥</strong>
            {snapshot.liveFetchMessage}
          </div>
        ) : null}

        <div className="layout">
          <aside className="panel">
            <h2>主题</h2>
            <div className="filter-list">
              <button className={topic === "all" ? "active" : ""} onClick={() => setTopic("all")}>
                全部主题
              </button>
              {TOPICS.map((item) => (
                <button
                  key={item.id}
                  className={topic === item.id ? "active" : ""}
                  onClick={() => setTopic(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <h2 style={{ marginTop: 18 }}>来源</h2>
            <div className="filter-list">
              {SOURCE_FILTERS.map((item) => (
                <button
                  key={item.id}
                  className={source === item.id ? "active" : ""}
                  onClick={() => setSource(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </aside>

          <section className="feed">
            {items.length === 0 ? (
              <div className="panel empty">当前筛选下没有条目。</div>
            ) : (
              items.map((item) => <FeedCard key={item.id} item={item} />)
            )}
          </section>
        </div>
      </main>
    </>
  );
}

function FeedCard({ item }: { item: FeedItem }) {
  return (
    <article className="card">
      <div className="labels">
        {item.sample ? <span className="label sample">示例数据</span> : null}
        {item.highValue ? <span className="label high">高价值</span> : null}
        {item.topics.map((topic) => (
          <span className="label" key={topic}>
            {topicLabel(topic)}
          </span>
        ))}
      </div>
      <h3>{item.title}</h3>
      <div className="muted">
        {item.sourceName}
        {item.sourceHandle ? ` · @${item.sourceHandle}` : ""} · {formatShanghaiTime(item.publishedAt)}
      </div>
      <p>{item.summary}</p>
      {item.points.length > 0 ? (
        <ul className="points">
          {item.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      ) : null}
      <div className="card-actions">
        {item.analysisId ? <a href={`/analysis/${item.analysisId}`}>阅读深度分析</a> : null}
        {item.url ? (
          <a href={item.url} target="_blank" rel="noreferrer">
            查看来源
          </a>
        ) : null}
      </div>
    </article>
  );
}
