import { notFound } from "next/navigation";
import { formatShanghaiTime } from "@/lib/format";
import { getFeedSnapshot } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

export default async function AnalysisPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const snapshot = await getFeedSnapshot();
  const analysis = snapshot.analyses.find((item) => item.id === id);
  if (!analysis) notFound();

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="/">
            AI 资讯研读
          </a>
          <div className="meta">深度分析</div>
        </div>
      </header>
      <main className="wrap">
        {analysis.sample || analysis.placeholder ? (
          <div className="banner sample" data-testid="sample-banner">
            <strong>示例数据</strong>
            这是分析页格式占位，不是对真实事件或真实帖文的判断。
          </div>
        ) : null}

        {snapshot.liveFetch !== "live" ? (
          <div className="banner wait" data-testid="waiting-banner">
            <strong>实时抓取等待 X API 密钥</strong>
            {snapshot.liveFetchMessage}
          </div>
        ) : null}

        <article className="panel analysis">
          <p className="muted">
            <a href="/">返回最新资讯</a>
          </p>
          <h1>{analysis.title}</h1>
          <p className="muted">
            {analysis.sourceName} · {formatShanghaiTime(analysis.publishedAt)}
            {analysis.sourceUrl ? (
              <>
                {" "}
                ·{" "}
                <a href={analysis.sourceUrl} target="_blank" rel="noreferrer">
                  公开来源
                </a>
              </>
            ) : null}
          </p>
          <p>{analysis.dek}</p>

          <section className="section">
            <h2>已核实事实</h2>
            <ul className="points">
              {analysis.verifiedFacts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </section>

          {analysis.sections.map((section) => (
            <section className="section" key={section.heading}>
              <h2>{section.heading}</h2>
              <p>{section.body}</p>
            </section>
          ))}

          <section className="section">
            <h2>需要分开看的地方</h2>
            <ul className="points">
              {analysis.caveats.map((caveat) => (
                <li key={caveat}>{caveat}</li>
              ))}
            </ul>
          </section>
        </article>
      </main>
    </>
  );
}
