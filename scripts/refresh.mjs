import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const REFRESH_INTERVAL_MINUTES = 6 * 60;
const DATA_DIR = path.join(process.cwd(), "data");
const FEED_PATH = path.join(DATA_DIR, "feed.json");
const X_API_BASE = "https://api.x.com/2";

const WATCH_ACCOUNTS = [
  { name: "Serenity", handle: "aleabitoreddit" },
  { name: "Elon Musk", handle: "elonmusk" },
];

const SAMPLE_ITEMS = [
  {
    id: "sample-pcb-001",
    kind: "sample",
    sample: true,
    highValue: false,
    title: "【示例】AI 服务器 PCB 层数与材料观察卡片",
    summary:
      "这是一张示例摘要卡片，用来展示 PCB 主题在本站的写法。它不是任何真实帖文，也不引用任何账号的原话。",
    points: [
      "示例要点：卡片会列出可核对的观察点，而不是行情口号。",
      "示例要点：真实数据接入后，这里会改成对应帖文的摘录与归纳。",
      "示例要点：来源、时间和原文链接会一并展示。",
    ],
    topics: ["pcb", "ai"],
    sourceId: "sample",
    sourceName: "示例数据",
    publishedAt: "2026-12-20T00:00:00.000Z",
  },
  {
    id: "sample-cpo-001",
    kind: "sample",
    sample: true,
    highValue: false,
    title: "【示例】CPO / 光互联主题摘要卡片",
    summary:
      "这是一张示例摘要卡片，用来展示 CPO（共封装光学）主题的阅读格式。内容为占位说明，不是抓取结果。",
    points: [
      "示例要点：CPO 条目会归入光互联与封装相关主题。",
      "示例要点：高价值条目会额外给出深度分析入口。",
      "示例要点：在拿到 X API 密钥前，不会出现真实推文。",
    ],
    topics: ["cpo", "semiconductor"],
    sourceId: "sample",
    sourceName: "示例数据",
    publishedAt: "2026-12-20T00:05:00.000Z",
  },
  {
    id: "sample-semi-001",
    kind: "sample",
    sample: true,
    highValue: false,
    title: "【示例】半导体制造与设备主题卡片",
    summary:
      "这是一张示例摘要卡片，用来展示半导体主题筛选。文字仅说明页面结构，不陈述未经核实的产业事实。",
    points: [
      "示例要点：可用主题筛选只看半导体相关卡片。",
      "示例要点：摘要下方会抽出 2 到 4 条有用信息。",
      "示例要点：示例标签会固定显示在卡片顶部。",
    ],
    topics: ["semiconductor", "chip"],
    sourceId: "sample",
    sourceName: "示例数据",
    publishedAt: "2026-12-20T00:10:00.000Z",
  },
  {
    id: "sample-chip-001",
    kind: "sample",
    sample: true,
    highValue: true,
    title: "【示例】芯片主题高价值卡片与分析入口",
    summary:
      "这是一张示例高价值卡片。它演示“摘要 + 要点 + 深度分析”的结构，分析页同样标明为示例占位。",
    points: [
      "示例要点：高价值条目会单独进入分析页。",
      "示例要点：分析页区分已核实事实与待补充内容。",
      "示例要点：没有公开来源时，不会编造结论。",
    ],
    topics: ["chip", "ai"],
    sourceId: "sample",
    sourceName: "示例数据",
    publishedAt: "2026-12-20T00:15:00.000Z",
    analysisId: "sample-analysis-format",
  },
  {
    id: "sample-robot-001",
    kind: "sample",
    sample: true,
    highValue: false,
    title: "【示例】机器人主题摘要卡片",
    summary:
      "这是一张示例摘要卡片，用来展示机器人主题。它帮助检查筛选和排版，不代表任何真实账号动态。",
    points: [
      "示例要点：机器人条目可与 AI 主题同时标记。",
      "示例要点：来源筛选可单独查看示例数据。",
      "示例要点：正式数据会替换这些占位卡片。",
    ],
    topics: ["robotics", "ai"],
    sourceId: "sample",
    sourceName: "示例数据",
    publishedAt: "2026-12-20T00:20:00.000Z",
  },
  {
    id: "sample-watch-001",
    kind: "sample",
    sample: true,
    highValue: false,
    title: "【示例】关注账号接入说明（Serenity / Elon Musk）",
    summary:
      "本站计划通过官方 X API 读取关注账号的公开帖文。当前没有密钥，因此这里只说明接入方式，不展示、不转述、也不编造这些账号的帖文。",
    points: [
      "计划关注：Serenity（配置用户名 aleabitoreddit）与 Elon Musk（@elonmusk）。",
      "读取路径：环境变量 X_BEARER_TOKEN + 官方接口 api.x.com。",
      "在密钥到位前，页面只保留带“示例”标记的占位内容。",
    ],
    topics: ["ai", "semiconductor"],
    sourceId: "sample",
    sourceName: "示例数据",
    publishedAt: "2026-12-20T00:25:00.000Z",
  },
];

const SAMPLE_ANALYSES = [
  {
    id: "sample-analysis-format",
    itemId: "sample-chip-001",
    sample: true,
    placeholder: true,
    title: "【示例】深度分析页格式说明",
    dek: "这是分析页的占位样例，用来展示版式。它不包含真实产业判断，也不引用任何未提供的帖文。",
    sourceName: "示例数据",
    publishedAt: "2026-12-20T00:15:00.000Z",
    verifiedFacts: [
      "本页是示例，不是对真实事件的分析。",
      "正式分析只会写入能够回溯到公开来源的内容。",
    ],
    caveats: [
      "请勿把本页任何句子当作新闻或投资依据。",
      "拿到 X API 密钥后，高价值真实帖文才会生成对应分析。",
    ],
    sections: [
      {
        heading: "背景",
        body: "正式分析会先交代条目来源、时间和主题，并给出可点击的原文或公开出处。",
      },
      {
        heading: "已核实要点",
        body: "这一栏只放能在来源中直接核对的句子。核对不到的内容会留空，并标明待核实。",
      },
      {
        heading: "对关注主题的含义",
        body: "这一栏解释该条目与 PCB、CPO、半导体、芯片或机器人的关系，并区分来源原意与本站归纳。",
      },
      {
        heading: "仍不确定的地方",
        body: "预测、传闻和二手转述会单独列出，避免和已核实事实混在一起。",
      },
    ],
  },
];

const PUBLIC_ITEMS = [
  {
    id: "public-elad-gil-ai-10x-2027",
    kind: "public",
    sample: false,
    highValue: true,
    title: "Elad Gil 发表文章《AI 10X in 2027》",
    summary:
      "投资人 Elad Gil 于 2026 年 12 月 17 日在个人博客发表文章，标题为“AI 10X in 2027”。作者称这是一组随笔式判断，并写明其中许多预测可能会错。",
    points: [
      "文章公开发布于 https://blog.eladgil.com/p/ai-10x-in-2027 ，日期为 2026 年 12 月 17 日。",
      "作者把能力增长描述为指数型，把传播与落地描述为更慢的线性过程。",
      "文中关于 2027 年的内容属于作者预测，不是已发生的统计结果。",
    ],
    topics: ["ai", "robotics", "chip"],
    sourceId: "eladgil",
    sourceName: "Elad Gil Blog",
    publishedAt: "2026-12-17T00:00:00.000Z",
    url: "https://blog.eladgil.com/p/ai-10x-in-2027",
    analysisId: "analysis-elad-gil-ai-10x-2027",
  },
];

const PUBLIC_ANALYSES = [
  {
    id: "analysis-elad-gil-ai-10x-2027",
    itemId: "public-elad-gil-ai-10x-2027",
    sample: false,
    placeholder: false,
    title: "深度分析：Elad Gil《AI 10X in 2027》",
    dek: "以下内容只整理该公开文章里写明的句子与判断，并区分“作者原文主张”和“已经发生的事实”。",
    sourceName: "Elad Gil Blog",
    sourceUrl: "https://blog.eladgil.com/p/ai-10x-in-2027",
    publishedAt: "2026-12-17T00:00:00.000Z",
    verifiedFacts: [
      "文章标题为“AI 10X in 2027”，作者署名 Elad Gil，页面日期为 Dec 17, 2026。",
      "作者在副标题中写明：这是一些随想，其中许多可能会错。",
      "作者写道，AI 能力在按指数复利，传播近似线性，落地更慢，并据此提出理解差距与部署差距。",
      "作者把未来使用者分成 99%、1% 与 0.0001% 三类，并称这是他对接下来两年的判断。",
      "作者写到芯片、软硬件协同设计和机器人，但这些段落同样是文章中的观察或预期，不是本站独立核实的产业数据。",
    ],
    caveats: [
      "“2027 年将 10X”是文章标题和作者预期，本站没有把它写成已经实现的结果。",
      "文中“实验室领先湾区 AI 六个月”等时间差，是作者估计；文章也写明原计划中的图表被省略。",
      "文中提到的公司、产品与事件，本分析只在作者原文出现时转述其说法，不补充未给出处的数字。",
      "本文不是投资建议。",
    ],
    sections: [
      {
        heading: "文章实际写了什么",
        body: "公开页面显示，Elad Gil 在 2026 年 12 月 17 日发表《AI 10X in 2027》。开篇称 AI 仍在加速，并举例说一年前的能力如今已像另一个阶段。作者同时写明，后文许多预测可能会错。因此，阅读时应把标题中的“10X”理解为作者对 2027 年的预期框架，而不是已经完成的测量。",
      },
      {
        heading: "能力、传播与落地的时间差",
        body: "作者主张：AI 能力按指数增长，信息传播接近线性，真实部署更慢。他据此区分两类差距。第一类是理解差距：他认为实验室领先湾区 AI 圈约六个月，湾区再领先其他科技圈约六个月，后者再领先世界其他地方一年以上。第二类是部署差距：他认为今天实验室及相关公司的收入，相对三到五年后仍会显得很小，因为大部分世界尚未真正采用 AI。这些时间差是作者估计，文章没有给出对应统计表。",
      },
      {
        heading: "99% / 1% / 0.0001% 的划分",
        body: "作者预测，接下来两年人们会分成不同采用强度的群体。他所说的 99% 主要把 AI 当作聊天工具使用；1% 会更激进地采用，并被他描述为可能更快建设数据中心、推进药物和数学进展；0.0001% 则指少数前沿实验室里能更早接触模型的人。这些比例是作者的分类方式，文中没有给出划分方法或样本。",
      },
      {
        heading: "与芯片、硬件和机器人相关的段落",
        body: "文章有专门段落谈到硬件：作者认为芯片会更可互换，软件和固件的相对重要性可能下降，因为内核工程可能从一年缩短到数天；他还写到软硬件协同设计会越来越常见，并称机器人领域已有值得关注的早期进展。这些句子来自原文，属于作者观察。本站关注的 PCB、CPO 与半导体供应链，并没有在这篇文章里被展开成具体公司清单。",
      },
      {
        heading: "作者对 2027 年的其他预期",
        body: "作者还预期：智能体协作会从单个助手转向可调度的“agentic swarms”；更多学科可能突然变得可用；网络攻击与防御投入可能上升；科学、物理、材料和机器人会继续出现新结果。他把当前的自我改进描述为较弱形式的 recursive self-improvement。以上均为文章中的预测或判断，需要与已核实事实分开看。",
      },
      {
        heading: "本站如何使用这类高价值条目",
        body: "这类文章值得单独深读，是因为它给出了可核对的公开出处、明确日期，以及一组会影响 AI 与硬件关注列表的判断。本站的处理方式是：先固定来源链接，再摘出原文主张，最后单列不确定之处。在 X API 密钥可用之前，来自 Serenity、Elon Musk 等账号的帖文不会用类似方式补写，因为本站不会抓取非官方镜像，也不会编造帖文。",
      },
    ],
  },
];

function waitingMessage() {
  return "实时抓取正在等待 X API 密钥。当前页面展示带标记的示例条目，以及可公开核对的文章。";
}

function sampleSnapshot(now) {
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

async function xGet(pathname, token, params) {
  const url = new URL(`${X_API_BASE}${pathname}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(`X API ${pathname} failed with HTTP ${response.status}`);
  }
  return response.json();
}

function mapPosts(payload) {
  const users = new Map((payload.includes?.users ?? []).map((user) => [user.id, user]));
  return (payload.data ?? []).map((tweet) => {
    const user = tweet.author_id ? users.get(tweet.author_id) : undefined;
    const username = user?.username ?? "unknown";
    return {
      id: tweet.id,
      text: tweet.text,
      createdAt: tweet.created_at ?? new Date().toISOString(),
      username,
      name: user?.name ?? username,
      likeCount: tweet.public_metrics?.like_count ?? 0,
      retweetCount: tweet.public_metrics?.retweet_count ?? 0,
      replyCount: tweet.public_metrics?.reply_count ?? 0,
      url: `https://x.com/${username}/status/${tweet.id}`,
    };
  });
}

function detectTopics(text) {
  const haystack = text.toLowerCase();
  const rules = [
    ["pcb", ["pcb", "电路板", "线路板"]],
    ["cpo", ["cpo", "co-packaged", "光模块", "photonic"]],
    ["semiconductor", ["semiconductor", "半导体", "foundry"]],
    ["chip", ["chip", "gpu", "芯片", "nvidia"]],
    ["robotics", ["robot", "robotics", "机器人"]],
    ["ai", ["ai", "llm", "人工智能"]],
  ];
  const matched = rules.filter(([, keys]) => keys.some((key) => haystack.includes(key))).map(([id]) => id);
  return matched.length > 0 ? matched : ["ai"];
}

function clip(text, max) {
  return text.length <= max ? text : `${text.slice(0, max - 1).trim()}…`;
}

function normalizePostText(text) {
  return text
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/@\w+/g, " ")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isSubstantivePost(text) {
  const normalized = normalizePostText(text);
  if (!normalized) return false;
  if (/^(hi|hello|hey|thanks|thank you|good morning|大家好|早上好|晚安|恭喜|生日快乐)\b/i.test(normalized)) return false;
  if (/(followers|most followed|关注者|粉丝)/i.test(normalized) && !/(芯片|半导体|激光|供应链|估值|融资|chip|gpu|robot)/i.test(normalized)) {
    return false;
  }
  const hasNumber = /\d/.test(normalized);
  const substanceRe =
    /(%|\$[A-Za-z]{1,6}\b|亿|万|million|billion|percent|估值|融资|出货|产能|订单|协议|激光|基板|晶圆|封装|光模块|供应链|发布|推出|宣布|目标|预计|launch|deal|agreement|demand|revenue)/i;
  const hasSubstance = substanceRe.test(normalized) || (hasNumber && normalized.length >= 80);
  const sentences = normalized.split(/(?<=[。！？.!?])\s+/).filter(Boolean);
  if (/(卧槽|哈哈+|呵呵|笑死|绷不住|离谱|🤣|😂|😅|lol\b|lmao\b|omg\b|怎么做到|好多[~～!！]*$)/i.test(normalized) && !(hasNumber && substanceRe.test(normalized) && normalized.length >= 80)) {
    return false;
  }
  if (normalized.length < 36 && !hasSubstance) return false;
  if (sentences.length <= 1 && normalized.length < 70 && !hasSubstance) return false;
  if (!hasSubstance && normalized.length < 110) return false;
  return true;
}

function usefulPoints(text, summary) {
  const sentences = text
    .replace(/\s+/g, " ")
    .split(/(?<=[。！？.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const summaryKey = summary.replace(/…$/, "").slice(0, 40);
  return sentences
    .filter((sentence) => !sentence.startsWith(summaryKey) && sentence !== summary)
    .filter((sentence) => isSubstantivePost(sentence) || /\d|估值|融资|发布|宣布/.test(sentence))
    .slice(0, 4);
}

function summarizePost(post) {
  if (!isSubstantivePost(post.text)) return null;
  const topics = detectTopics(post.text);
  const engagement = post.likeCount + post.retweetCount * 2 + post.replyCount;
  const watched = WATCH_ACCOUNTS.some((account) => account.handle === post.username);
  const highValue = (watched && (engagement >= 200 || post.text.length >= 180)) || engagement >= 500;
  const summary = clip(post.text.replace(/\s+/g, " "), 140);
  return {
    id: `x-${post.id}`,
    kind: "x",
    sample: false,
    highValue,
    title: clip(`${post.name}：${summary}`, 80),
    summary,
    points: usefulPoints(post.text, summary),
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

function analyzeItem(item) {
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
      { heading: "原文", body: item.originalText },
      { heading: "摘要", body: item.summary },
      { heading: "抽出的要点", body: item.points.join(" ") },
    ],
  };
}

async function fetchLivePosts(token) {
  const collected = [];
  for (const account of WATCH_ACCOUNTS) {
    const userPayload = await xGet(`/users/by/username/${encodeURIComponent(account.handle)}`, token, {
      "user.fields": "id,name,username",
    });
    const userId = userPayload.data?.id;
    if (!userId) continue;
    const timeline = await xGet(`/users/${encodeURIComponent(userId)}/tweets`, token, {
      max_results: "20",
      exclude: "retweets,replies",
      "tweet.fields": "created_at,public_metrics,author_id",
      expansions: "author_id",
      "user.fields": "name,username",
    });
    collected.push(...mapPosts(timeline));
  }

  const search = await xGet("/tweets/search/recent", token, {
    query: "(PCB OR CPO OR semiconductor OR chip OR GPU OR robotics OR 芯片 OR 机器人 OR 半导体) -is:retweet",
    max_results: "20",
    "tweet.fields": "created_at,public_metrics,author_id",
    expansions: "author_id",
    "user.fields": "name,username",
  });
  collected.push(...mapPosts(search));

  const unique = new Map();
  for (const post of collected) unique.set(post.id, post);
  return [...unique.values()];
}

async function main() {
  console.log("refresh: paused; not calling the X API");
  return;
  const now = new Date();
  const token = process.env.X_BEARER_TOKEN?.trim() ?? "";
  let snapshot = sampleSnapshot(now);

  if (token) {
    const posts = await fetchLivePosts(token);
    const items = posts.map(summarizePost).filter(Boolean);
    snapshot = {
      generatedAt: now.toISOString(),
      lastUpdated: now.toISOString(),
      refreshIntervalMinutes: REFRESH_INTERVAL_MINUTES,
      liveFetch: "live",
      liveFetchMessage: "已使用官方 X API 读取公开帖文。",
      sampleMode: false,
      items: [...items, ...PUBLIC_ITEMS],
      analyses: [...items.map(analyzeItem).filter(Boolean), ...PUBLIC_ANALYSES],
    };
  }

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(FEED_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
  console.log(`refresh: wrote ${FEED_PATH} liveFetch=${snapshot.liveFetch} items=${snapshot.items.length}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
