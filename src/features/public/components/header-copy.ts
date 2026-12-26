/**
 * 前台 Header 的文案表与语言类型。
 *
 * 单独抽出来是为了让 `desktop-nav.tsx` / `mobile-nav-drawer.tsx` 能拿到同一份类型，
 * 而不必从 `header.tsx` 反向导入（那会形成循环依赖）。
 */
export type PublicLanguage = "zh" | "en";

export type HeaderCopy = {
  homeLabel: string;
  homeNavLabel: string;
  languageLabel: string;
  /** 顶栏 5 大重组入口文案 */
  latestArticles: string;
  dealsGroupLabel: string;
  dealsGroupDescription: string;
  reviewsLabel: string;
  regionsGroupLabel: string;
  regionsGroupDescription: string;
  featuresGroupLabel: string;
  featuresGroupDescription: string;
  searchHref: string;
  searchLabel: string;
  searchPlaceholder: string;
  advertiseHref: string;
  advertiseLabel: string;
  stockMonitorHref: string;
  stockMonitorLabel: string;
  stockMonitorTitle: string;
  stockMonitorDescription: string;
  errorLabel: string;
  errorDescription: string;
  navigationTitle: string;
  articleCategories: string;
  moreCategories: string;
  articleCategoriesDescription: string;
  siteInfoTitle: string;
};

export const headerCopy: Record<PublicLanguage, HeaderCopy> = {
  zh: {
    homeLabel: "服务器GO Cloud Infra Research",
    homeNavLabel: "首页",
    languageLabel: "EN",
    latestArticles: "最新",
    dealsGroupLabel: "优惠情报",
    dealsGroupDescription: "实时追踪高性价比 VPS 促销、站长精选与黑五特惠。",
    reviewsLabel: "深度实测",
    regionsGroupLabel: "按地区选",
    regionsGroupDescription: "按美国、中国香港、日韩等热门机房位置快速筛选。",
    featuresGroupLabel: "线路与特性",
    featuresGroupDescription: "按原生双 ISP 家宽、CN2 GIA、不限流量与高防等需求查找。",
    searchHref: "/search",
    searchLabel: "搜索",
    searchPlaceholder: "搜索商家、CN2 GIA、双 ISP 家宽或优惠码…",
    advertiseHref: "/contact",
    advertiseLabel: "广告合作",
    stockMonitorHref: "https://go.fwqgo.com",
    stockMonitorLabel: "补货看板",
    stockMonitorTitle: "实时补货看板",
    stockMonitorDescription: "18 家热门商家现货监控 · 一键订阅补货提醒",
    errorLabel: "分类暂不可用",
    errorDescription: "分类暂时加载失败，可以先浏览最新资讯或稍后刷新页面。",
    navigationTitle: "主导航",
    articleCategories: "全部频道",
    moreCategories: "更多频道",
    articleCategoriesDescription:
      "按地区、线路与内容类型，浏览服务器测评与促销资讯。",
    siteInfoTitle: "关于本站",
  },
  en: {
    homeLabel: "fwqgo Cloud Infra Research",
    homeNavLabel: "Home",
    languageLabel: "中文",
    latestArticles: "Latest",
    dealsGroupLabel: "Deals",
    dealsGroupDescription: "Curated VPS promotions, budget picks, and editor recommendations.",
    reviewsLabel: "Reviews",
    regionsGroupLabel: "Regions",
    regionsGroupDescription: "Browse servers by US, Hong Kong, China, Japan, Korea, and more.",
    featuresGroupLabel: "Networks & Specs",
    featuresGroupDescription: "Filter by residential IP, CN2 GIA, unlimited bandwidth, and DDoS protection.",
    searchHref: "/search?lang=en",
    searchLabel: "Search",
    searchPlaceholder: "Search providers, CN2 GIA, residential IP, deals…",
    advertiseHref: "/en/contact",
    advertiseLabel: "Advertise",
    stockMonitorHref: "https://go.fwqgo.com",
    stockMonitorLabel: "Live Stock",
    stockMonitorTitle: "Live Stock Monitor",
    stockMonitorDescription: "Real-time VPS restock tracking & Telegram alerts",
    errorLabel: "Categories unavailable",
    errorDescription:
      "Categories failed to load. You can browse latest articles or refresh later.",
    navigationTitle: "Main navigation",
    articleCategories: "All channels",
    moreCategories: "More",
    articleCategoriesDescription:
      "Browse server reviews, benchmarks, and deal news by channel.",
    siteInfoTitle: "About this site",
  },
};
