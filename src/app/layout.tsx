import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "简历 JD 匹配评分器",
  description: "粘贴简历和目标岗位 JD，查看匹配分数、缺口和优化建议。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
