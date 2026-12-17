import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";

import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "FWQGO VPS 补货监控 · 官网库存实时追踪与浏览器推送",
  description:
    "实时追踪主流海外 VPS 商家官网库存，支持按地区、优化线路与月价筛选，缺货套餐补货时通过浏览器网页推送即时提醒。",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_VPS_URL ?? "https://vps.fwqgo.com",
  ),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#6547D9",
};

export default function VpsRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-dvh bg-zinc-50 font-sans text-zinc-900 antialiased">
        {children}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
