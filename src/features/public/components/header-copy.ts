/**
 * 前台 Header 的文案表与语言类型。
 *
 * 单独抽出来是为了让 `desktop-nav.tsx` / `mobile-nav-drawer.tsx` 能拿到同一份类型，
 * 而不必从 `header.tsx` 反向导入（那会形成循环依赖）。
 *
 * **导航里出现的所有可见文字都要在这里**，不要在 JSX 里写裸字符串：2026-09-25 之前
 * 「最新文章」「选购工具」和两个工具项的标题/描述是硬编码的，桌面写 `Journal`、
 * 移动写 `Latest articles` —— 同一个入口在两种视口下有两个英文名。
 */
export type PublicLanguage = "zh" | "en";

export type HeaderCopy = {
  homeLabel: string;
  languageLabel: string;
  /** 导航顶层直链，桌面与移动共用。 */
  latestArticles: string;
  searchHref: string;
  searchLabel: string;
  errorLabel: string;
  errorDescription: string;
  navigationTitle: string;
  articleCategories: string;
  articleCategoriesDescription: string;
  siteInfoTitle: string;
};

export const headerCopy: Record<PublicLanguage, HeaderCopy> = {
  zh: {
    homeLabel: "服务器GO Cloud Infra Research",
    languageLabel: "English",
    latestArticles: "最新文章",
    searchHref: "/search",
    searchLabel: "搜索",
    errorLabel: "分类暂不可用",
    errorDescription: "分类暂时加载失败，可以先浏览最新文章或稍后刷新页面。",
    navigationTitle: "导航",
    articleCategories: "资讯分类",
    articleCategoriesDescription:
      "按地区、线路与优惠类型，浏览服务器测评与促销资讯。",
    siteInfoTitle: "关于本站",
  },
  en: {
    homeLabel: "fwqgo Cloud Infra Research",
    languageLabel: "中文",
    latestArticles: "Latest articles",
    searchHref: "/search?lang=en",
    searchLabel: "Search",
    errorLabel: "Categories unavailable",
    errorDescription:
      "Categories failed to load. You can browse latest articles or refresh later.",
    navigationTitle: "Navigation",
    articleCategories: "Article categories",
    articleCategoriesDescription:
      "Browse server reviews, benchmarks, and deal news by category.",
    siteInfoTitle: "About this site",
  },
};
