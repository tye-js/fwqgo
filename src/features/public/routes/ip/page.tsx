import type { Metadata } from "next";

import Header from "@/features/public/components/header";
import Footer from "@/features/public/components/footer";
import { IpCheckTool } from "@/features/public/components/tools/ip-check-tool";

function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_URL ?? "https://fwqgo.com").replace(
    /\/+$/,
    "",
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  const title = "本机 IP 查询：国内直连 IP 与海外代理出口 IP 双通道检测 · 服务器go";
  const description =
    "一键同时查询你的国内直连出口 IP（运营商/省市）与海外代理出口 IP（国家/城市/ASN/ISP），快速验证 Clash / sing-box / Shadowrocket 分流规则是否生效，并支持一键带入美西 CN2 GIA 回程路由实测。";
  const url = `${siteUrl}/ip`;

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

export default function IpCheckPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header language="zh" />
      <IpCheckTool />
      <Footer language="zh" />
    </div>
  );
}
