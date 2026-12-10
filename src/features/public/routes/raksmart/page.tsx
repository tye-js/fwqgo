import type { Metadata } from "next";

import Header from "@/features/public/components/header";
import Footer from "@/features/public/components/footer";
import { RaksmartCampaignPage } from "@/features/public/components/campaigns/raksmart-campaign-page";

function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_URL ?? "https://fwqgo.com").replace(
    /\/+$/,
    "",
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  const title =
    "AI 开发出海专享：折合 $7.49/月续费同价！CN2 GIA+CMIN2 线路机 + 双 ISP 落地 + 弹性 IP";
  const description =
    "大陆开发者用 AI 终极方案：RAKsmart 硅谷 1G 带宽 1T 流量 CN2 GIA/CMIN2 线路机 + NTT 双 ISP 独享静态落地机 + 同机房 0 流量私有内网与弹性 IP（CN2 $1/月、双 ISP $2/月），全系续费同价，附 AI 一键部署指令。";
  const url = `${siteUrl}/raksmart`;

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

export default function RaksmartPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header language="zh" />
      <RaksmartCampaignPage />
      <Footer language="zh" />
    </div>
  );
}
