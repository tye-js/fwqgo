export const CAMPAIGN_EVENT_TYPES = ["page_view", "link_click"] as const;
export type CampaignEventType = (typeof CAMPAIGN_EVENT_TYPES)[number];

export const CAMPAIGN_PLACEMENTS = [
  "page",
  "configurator",
  "matrix",
  "hero",
  "footer",
] as const;
export type CampaignPlacement = (typeof CAMPAIGN_PLACEMENTS)[number];

export type CampaignDefinition = {
  slug: string;
  name: string;
  publicPath: string;
};

export const REGISTERED_CAMPAIGNS: Record<string, CampaignDefinition> = {
  raksmart: {
    slug: "raksmart",
    name: "AI 开发出海专享 · RAKsmart 硅谷双机专线",
    publicPath: "/raksmart",
  },
};

export const CAMPAIGN_PLACEMENT_LABELS: Record<string, string> = {
  page: "整页浏览",
  configurator: "交互式选配台",
  matrix: "产品矩阵卡片",
  hero: "首屏主视觉",
  footer: "页尾转化区",
};

const SHANGHAI_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function getCampaignStatDate(date = new Date()): string {
  return SHANGHAI_DATE_FORMATTER.format(date);
}
