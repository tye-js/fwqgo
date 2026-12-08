/**
 * 前台导航的**唯一数据源**：桌面 5 组重组菜单与移动抽屉共用这一份结构。
 *
 * 将数据库 16 个扁平历史分类按用户决策心智重组为 5 个一级入口：
 * 1. 最新（直链）
 * 2. 优惠情报（下拉：促销优惠 / 便宜 VPS / 站长推荐 + 热门专题）
 * 3. 深度实测（直链：服务器测评）
 * 4. 按地区选（下拉：美国 / 中国香港 / 日本 / 韩国 / 国内）
 * 5. 线路与特性（下拉：原生IP / 不限流量 / 出海 / 高防 / 超大带宽 / 免费 + 高频线路标签）
 *
 * 所有底层 URL 保持 `/fwq/<slug>/page/1` 原样，零 SEO 损失、零死链。
 */

import {
  publicArticleCategoryDescription,
  publicArticleCategoryName,
} from "@/features/shared/lib/public-article-category";

import type { HeaderCopy, PublicLanguage } from "./header-copy";

export type PublicNavLink = {
  label: string;
  href: string;
  description?: string | null;
  matchPrefixes?: readonly string[];
};

export type PublicNavGroup = {
  key: "deals" | "regions" | "features";
  title: string;
  description: string;
  links: PublicNavLink[];
  shortcuts?: PublicNavLink[];
};

export type PublicNavModel = {
  home: PublicNavLink;
  latest: PublicNavLink;
  /** 深度实测直链（当分类存在时） */
  reviews: PublicNavLink | null;
  /** 重组后的 3 个下拉分组：优惠情报、按地区选、线路与特性 */
  groups: PublicNavGroup[];
  /** 保留平铺列表供测试/兜底复用 */
  featuredCategories: PublicNavLink[];
  categories: PublicNavLink[];
  search: PublicNavLink;
  advertise: PublicNavLink;
};

const DEAL_SLUGS = ["promotions", "cheap-vps", "zztj"] as const;
const REVIEW_SLUG = "server-reviews";
const REGION_SLUGS = ["usa-vps", "hk-vps", "jp-vps", "kr-vps", "fuwuqi"] as const;
const FEATURE_SLUGS = [
  "isp-vps",
  "unlimited-traffic-vps",
  "export-vps",
  "ddos-vps",
  "large-bandwidth-vps",
  "free-vps",
  "vps",
] as const;

/**
 * 导航展现层的可读名称清洗：
 * - 数据库中历史分类名如「香港服务器CN」「便宜的服务器」在导航展示层更自然，
 *   且在地区枚举中严格遵守「中国香港 / Hong Kong, China」规范。
 * - 不改动 `categories` 原始列表中的字段，保证历史测试与数据库回读一致。
 */
const NAV_GROUP_LABEL_OVERRIDES: Record<
  string,
  { zh?: string; en?: string }
> = {
  "hk-vps": { zh: "中国香港", en: "Hong Kong, China" },
  "usa-vps": { zh: "美国节点", en: "United States" },
  "jp-vps": { zh: "日本节点", en: "Japan" },
  "kr-vps": { zh: "韩国节点", en: "South Korea" },
  fuwuqi: { zh: "中国内地", en: "China Mainland" },
  "cheap-vps": { zh: "便宜 VPS", en: "Budget VPS" },
  "isp-vps": { zh: "原生 / 住宅 IP", en: "Residential & ISP IP" },
  "unlimited-traffic-vps": { zh: "不限流量", en: "Unlimited Bandwidth" },
  "export-vps": { zh: "出海业务", en: "Global Business" },
  "ddos-vps": { zh: "高防抗打", en: "DDoS Protection" },
  "large-bandwidth-vps": { zh: "超大带宽", en: "High Bandwidth" },
  "free-vps": { zh: "免费体验", en: "Free VPS" },
};

export function publicPathPrefix(language: PublicLanguage) {
  return language === "en" ? "/en" : "";
}

export function buildPublicNav(input: {
  language: PublicLanguage;
  copy: HeaderCopy;
  categories: Array<{
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    enName?: string | null;
    enSlug?: string | null;
    enDescription?: string | null;
    zhPublishedPostCount?: number;
    enPublishedPostCount?: number;
  }>;
}): PublicNavModel {
  const { language, copy, categories } = input;
  const prefix = publicPathPrefix(language);
  const english = language === "en";

  const activeCategories = categories.filter((category) =>
    english
      ? (category.enPublishedPostCount ?? 0) > 0
      : (category.zhPublishedPostCount ?? 0) > 0,
  );

  const toNavLink = (
    category: (typeof activeCategories)[number],
    useDisplayOverride = false,
  ): PublicNavLink => {
    const englishSlug = category.enSlug?.trim()
      ? category.enSlug.trim()
      : category.slug;
    const slug = english ? englishSlug : category.slug;
    const baseLabel = english
      ? publicArticleCategoryName(category, "en")
      : category.name;
    const override = useDisplayOverride
      ? NAV_GROUP_LABEL_OVERRIDES[category.slug]?.[language]
      : undefined;

    return {
      label: override ?? baseLabel,
      href: `${prefix}/fwq/${encodeURIComponent(slug)}/page/1`,
      description: english
        ? publicArticleCategoryDescription(
            { ...category, description: category.description ?? null },
            "en",
          )
        : (category.description ?? null),
      matchPrefixes: [`${prefix}/fwq/${encodeURIComponent(slug)}/page/`],
    };
  };

  const allCategoryLinks = activeCategories.map((c) => toNavLink(c, false));

  const bySlug = new Map(activeCategories.map((c) => [c.slug, c]));
  const pickSlugs = (slugs: readonly string[]): PublicNavLink[] => {
    const items: PublicNavLink[] = [];
    for (const slug of slugs) {
      const cat = bySlug.get(slug);
      if (cat) items.push(toNavLink(cat, true));
    }
    return items;
  };

  const reviewCat = bySlug.get(REVIEW_SLUG);
  const reviewsLink = reviewCat
    ? {
        ...toNavLink(reviewCat, false),
        label: copy.reviewsLabel,
      }
    : null;

  const dealLinks = pickSlugs(DEAL_SLUGS);
  const regionLinks = pickSlugs(REGION_SLUGS);
  const featureLinks = pickSlugs(FEATURE_SLUGS);

  // 未归类的其他自定义分类自动收进「线路与特性」，避免后台新增分类丢失
  const groupedSlugs = new Set<string>([
    REVIEW_SLUG,
    ...DEAL_SLUGS,
    ...REGION_SLUGS,
    ...FEATURE_SLUGS,
  ]);
  for (const cat of activeCategories) {
    if (!groupedSlugs.has(cat.slug)) {
      featureLinks.push(toNavLink(cat, true));
    }
  }

  const groups: PublicNavGroup[] = [];
  if (dealLinks.length > 0) {
    groups.push({
      key: "deals",
      title: copy.dealsGroupLabel,
      description: copy.dealsGroupDescription,
      links: dealLinks,
      shortcuts: english
        ? [
            { label: "Black Friday", href: "/search?lang=en&q=Black+Friday" },
            { label: "Alipay VPS", href: "/search?lang=en&q=Alipay" },
          ]
        : [
            { label: "黑五专区", href: "/search?q=%E9%BB%91%E4%BA%94" },
            { label: "支持支付宝", href: "/search?q=%E6%94%AF%E4%BB%98%E5%AE%9D" },
          ],
    });
  }
  if (regionLinks.length > 0) {
    groups.push({
      key: "regions",
      title: copy.regionsGroupLabel,
      description: copy.regionsGroupDescription,
      links: regionLinks,
    });
  }
  if (featureLinks.length > 0) {
    groups.push({
      key: "features",
      title: copy.featuresGroupLabel,
      description: copy.featuresGroupDescription,
      links: featureLinks,
      shortcuts: english
        ? [
            { label: "CN2 GIA", href: "/search?lang=en&q=CN2+GIA" },
            { label: "CMIN2", href: "/search?lang=en&q=CMIN2" },
            { label: "1Gbps Port", href: "/search?lang=en&q=1Gbps" },
          ]
        : [
            { label: "CN2 GIA", href: "/search?q=CN2+GIA" },
            { label: "CMIN2", href: "/search?q=CMIN2" },
            { label: "三网优化", href: "/search?q=%E4%B8%89%E7%BD%91%E4%BC%98%E5%8C%96" },
            { label: "解锁流媒体", href: "/search?q=%E6%B5%81%E5%AA%92%E4%BD%93" },
          ],
    });
  }

  return {
    home: {
      label: copy.homeNavLabel,
      href: english ? "/en" : "/",
    },
    latest: {
      label: copy.latestArticles,
      href: `${prefix}/fwq/page/1`,
      matchPrefixes: [`${prefix}/fwq/page/`],
    },
    reviews: reviewsLink,
    groups,
    featuredCategories: allCategoryLinks.slice(0, 6),
    categories: allCategoryLinks,
    search: {
      label: copy.searchLabel,
      href: copy.searchHref,
      matchPrefixes: [copy.searchHref.split("?")[0] ?? copy.searchHref],
    },
    advertise: {
      label: copy.advertiseLabel,
      href: copy.advertiseHref,
      matchPrefixes: [copy.advertiseHref],
    },
  };
}
