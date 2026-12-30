import type { Metadata } from "next";

import Header from "@/features/public/components/header";
import Footer from "@/features/public/components/footer";
import { NexrouteCampaignPage } from "@/features/public/components/campaigns/nexroute-campaign-page";

function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_URL ?? "https://fwqgo.com").replace(
    /\/+$/,
    "",
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  const title =
    "NexRoute 新加坡 Lite 轻量型实机回程在线测速｜先测路由再入手 · 服务器go";
  const description =
    "服务器go 自购 NexRoute 新加坡 Lite 轻量型实机开放免费在线回程路由与延迟实测（支持一键测本机国内直连 IP 与电信/联通/移动三网样本），无缓存实时 NextTrace 逐跳验线，测完满意再入手。";
  const url = `${siteUrl}/nexroute`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: "服务器go",
    },
  };
}

export default function NexroutePage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header language="zh" />
      <NexrouteCampaignPage />
      <Footer language="zh" />
    </div>
  );
}
