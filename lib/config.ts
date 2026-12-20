import type { TopicId, WatchAccount } from "./types";

export const REFRESH_INTERVAL_MINUTES = 6 * 60;
export const REFRESH_INTERVAL_MS = REFRESH_INTERVAL_MINUTES * 60 * 1000;

export const TOPICS: { id: TopicId; label: string }[] = [
  { id: "pcb", label: "PCB" },
  { id: "cpo", label: "CPO" },
  { id: "semiconductor", label: "半导体" },
  { id: "chip", label: "芯片" },
  { id: "robotics", label: "机器人" },
  { id: "ai", label: "AI" },
];

export const WATCH_ACCOUNTS: WatchAccount[] = [
  {
    id: "serenity",
    name: "Serenity",
    handle: "aleabitoreddit",
    note: "公开资料显示该账号常用显示名为 Serenity，主题为 AI / 半导体供应链。",
  },
  {
    id: "elonmusk",
    name: "Elon Musk",
    handle: "elonmusk",
    note: "公开账号 @elonmusk。",
  },
];

export const TOPIC_QUERY =
  "(PCB OR CPO OR semiconductor OR chip OR GPU OR robotics OR 芯片 OR 机器人 OR 半导体) -is:retweet";
