import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import GlobalTrialBanner from "@/components/GlobalTrialBanner";
import Navbar from "@/components/Navbar";
import VideoPathWatcher from "@/components/VideoPathWatcher";
import UnreadWatcher from "@/components/UnreadWatcher";
import Heartbeat from "@/components/Heartbeat";
import { Suspense } from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "世外桃源 - 你的专属视频网站", // 🌟 修改了网站标题
  description: "拥有支付订阅和会员体系的视频平台",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/* 🌟 加上了 overflow-x-hidden，防止手机端左右滑动 */}
      <body className="min-h-full flex flex-col overflow-x-hidden">
        <Providers>
          {/* 记录最后上线时间的心跳 */}
          <Heartbeat />
          
          {/* 监听路径变化，强制刷新以销毁旧视频 */}
          <VideoPathWatcher />
          
          {/* 全局未读消息监听器 */}
          <UnreadWatcher />
          
          <GlobalTrialBanner />
          
          <Suspense fallback={<div className="h-16 bg-white shadow-sm" />}>
            <Navbar />
          </Suspense>

          <main className="flex-1">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}