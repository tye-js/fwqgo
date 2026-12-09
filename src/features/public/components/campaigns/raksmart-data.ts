export type BillingCycle = "yearly" | "monthly";
export type BundleIntent = "bundle" | "transit" | "landing";

export type RaksmartProduct = {
  id: string;
  role: "transit" | "landing";
  cycle: BillingCycle;
  name: string;
  badge: string;
  datacenter: string;
  specs: string[];
  originalPrice: number;
  exclusivePrice: number;
  monthlyEquivalent: number;
  priceUnit: string;
  savingsText: string;
  href: string;
  recommended?: boolean;
};

/**
 * 3 个高级视觉留白位：
 * 图片生成后放入 `public/img/campaigns/raksmart/` 并填入对应路径即可自动启用。
 */
export const RAKSMART_CAMPAIGN_IMAGES = {
  hero: "/img/campaigns/raksmart/raksmart-hero-v2.webp" as string | null,
  topology: "/img/campaigns/raksmart/raksmart-topology-v2.webp" as string | null,
  elasticIp: "/img/campaigns/raksmart/raksmart-elastic-ip-v2.webp" as string | null,
};

export const RAKSMART_PRODUCTS: RaksmartProduct[] = [
  {
    id: "transit-yearly",
    role: "transit",
    cycle: "yearly",
    name: "硅谷 SV 精品 CN2 线路机 · 年付",
    badge: "成套首选 · 入口中转",
    datacenter: "美国硅谷 (SV)",
    specs: [
      "2核 CPU / 4G 内存",
      "50G NVMe 固态硬盘",
      "1Gbps 带宽 / 1TB 流量",
      "回程 CN2 GIA + CMIN2",
      "支持免费私有内网",
      "支持加购 $1/月弹性 IP",
    ],
    originalPrice: 59.9,
    exclusivePrice: 54.9,
    monthlyEquivalent: 4.58,
    priceUnit: "/年",
    savingsText: "立省 $5.00/年 · 续费同价",
    href: "https://www.raksmart.com/cps/11332",
    recommended: true,
  },
  {
    id: "transit-monthly",
    role: "transit",
    cycle: "monthly",
    name: "硅谷 SV 精品 CN2 线路机 · 月付",
    badge: "灵活试水 · 入口中转",
    datacenter: "美国硅谷 (SV)",
    specs: [
      "2核 CPU / 4G 内存",
      "50G NVMe 固态硬盘",
      "1Gbps 带宽 / 1TB 流量",
      "回程 CN2 GIA + CMIN2",
      "支持免费私有内网",
      "支持加购 $1/月弹性 IP",
    ],
    originalPrice: 5.99,
    exclusivePrice: 5.49,
    monthlyEquivalent: 5.49,
    priceUnit: "/月",
    savingsText: "立省 $0.50/月 · 续费同价",
    href: "https://www.raksmart.com/cps/11331",
  },
  {
    id: "landing-yearly",
    role: "landing",
    cycle: "yearly",
    name: "硅谷 SV 双 ISP 落地机 · 年付",
    badge: "成套首选 · 纯净出口",
    datacenter: "美国硅谷 (SV)",
    specs: [
      "1核 CPU / 2G 内存",
      "50G HDD 硬盘",
      "NTT 5Gbps / 1TB 流量",
      "NTT 双 ISP 独享静态 IP",
      "同账号内网 0 流量互通",
      "24h IP 质量问题可工单更换",
    ],
    originalPrice: 55.2,
    exclusivePrice: 34.99,
    monthlyEquivalent: 2.92,
    priceUnit: "/年",
    savingsText: "立省 $20.21/年 · 续费同价",
    href: "https://www.raksmart.com/cps/11330",
    recommended: true,
  },
  {
    id: "landing-monthly",
    role: "landing",
    cycle: "monthly",
    name: "硅谷 SV 双 ISP 落地机 · 月付",
    badge: "灵活试水 · 纯净出口",
    datacenter: "美国硅谷 (SV)",
    specs: [
      "1核 CPU / 2G 内存",
      "50G HDD 硬盘",
      "NTT 5Gbps / 1TB 流量",
      "NTT 双 ISP 独享静态 IP",
      "同账号内网 0 流量互通",
      "24h IP 质量问题可工单更换",
    ],
    originalPrice: 5.52,
    exclusivePrice: 3.99,
    monthlyEquivalent: 3.99,
    priceUnit: "/月",
    savingsText: "立省 $1.53/月 · 续费同价",
    href: "https://www.raksmart.com/cps/11329",
  },
];

export const RAKSMART_ELASTIC_IP_TOOL = {
  name: "硅谷弹性 IP 增值小工具",
  pricePerMonth: 1,
  badge: "第 5 款 · 模块化扩展工具",
  headline: "仅需 $1/月按需加购，脏了即弃免换机",
  description:
    "购买线路机后可随时在 RAKsmart 控制台按需加购弹性 IP。无需重装系统、无需换机，哪个 IP 触发风控或送中直接取消续费即可；搭配落地机组成多 IP 出口池，可将 Claude、ChatGPT、Gemini 按域名规则独立分流隔离。",
  highlights: [
    "线路机后台随时一键加购，随用随加",
    "IP 被风控直接不续费，零迁移与重装成本",
    "与双 ISP 落地机组成多出口池，避免单 IP 故障导致全线 AI 罢工",
  ],
};

export const RAKSMART_AI_DEPLOY_PROMPT = `请帮我自动化部署一套“线路机中转 + 内网转发 + 落地机出口”的链式代理架构。
下方是我收到的两封《新的RAK云服务器信息》邮件内容：

【线路机信息（入口，回程CN2 GIA+CMIN2）】
（在此粘贴第一封邮件的IP、账号、密码、端口信息）

【落地机信息（出口，双ISP NTT静态IP）】
（在此粘贴第二封邮件的IP、账号、密码、端口信息）

请按以下要求通过 SSH 登录两台机器自动完成部署与联调：
1. 检查两台机器的内网连通性，确认内网 IP 可以互相 Ping 通。
2. 在【落地机】上安装并配置代理服务端，仅监听内网 IP 端口（如 Socks5，并设置强用户名和密码），确保不向公网暴露端口。
3. 在【线路机】上安装 sing-box，配置以下入站协议（二选一或同时配置）：
   - VLESS-Reality（监听 TCP 443 端口）
   - Hysteria2（监听 UDP 443 端口）
4. 在【线路机】上配置出站分流：默认将流量通过内网转发至【落地机】出口；如果后续我给线路机加了弹性 IP，请预留清晰的分流规则结构方便我按域名分配不同出口 IP。
5. 开启系统 BBR 拥塞控制，设置服务开机自启，并测试端到端连通性及落地出口 IP 是否正确。
6. 部署完成后，请直接输出可直接导入客户端的节点订阅链接和配置参数汇总。`;
