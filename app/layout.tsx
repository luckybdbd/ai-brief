import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI 资讯研读",
  description: "汇总 AI、PCB、CPO、半导体、芯片与机器人相关资讯，并给出摘要与高价值分析。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
