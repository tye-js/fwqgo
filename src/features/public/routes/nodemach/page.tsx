import type { Metadata } from "next";

import Header from "@/features/public/components/header";
import Footer from "@/features/public/components/footer";
import { NodemachCampaignPage } from "@/features/public/components/campaigns/nodemach-campaign-page";

function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_URL ?? "https://fwqgo.com").replace(
    /\/+$/,
    "",
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  const title =
    "NodeMach 美西 CN2 GIA 实机回程在线测速｜不退款先测再买 · 服务器go";
  const description =
    "NodeMach 美西圣何塞 CN2 GIA 不支持退款？服务器go 自购实机开放免费在线回程路由与延迟实测（支持测本机 IP 与电信/联通/移动三网节点），精准识别 AS4809 CN2 GIA / 9929 / CMIN2，测完满意再入手。";
  const url = `${siteUrl}/nodemach`;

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

export default function NodemachPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header language="zh" />
      <NodemachCampaignPage />
      <Footer language="zh" />
    </div>
  );
}
