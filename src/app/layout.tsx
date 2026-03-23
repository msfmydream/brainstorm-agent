import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brainstorm Agent",
  description: "多专家协作式项目复盘脑爆助手",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
