export function formatShanghaiTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function topicLabel(id: string): string {
  const labels: Record<string, string> = {
    pcb: "PCB",
    cpo: "CPO",
    semiconductor: "半导体",
    chip: "芯片",
    robotics: "机器人",
    ai: "AI",
  };
  return labels[id] ?? id;
}
