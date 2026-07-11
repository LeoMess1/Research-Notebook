import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "研迹 Trace｜个人论文与思路知识库",
  description: "整理阅读中的论文、批注、思路卡片与研究线索，让每一次阅读沉淀为自己的知识网络。",
  openGraph: {
    title: "研迹 Trace｜个人论文与思路知识库",
    description: "把读过的论文，变成自己的知识网络。",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "研迹 Trace｜个人论文与思路知识库",
    description: "把读过的论文，变成自己的知识网络。",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
