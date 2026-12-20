import type { Analysis, FeedItem } from "./types";

export const SAMPLE_ITEMS: FeedItem[] = [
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

export const SAMPLE_ANALYSES: Analysis[] = [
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
