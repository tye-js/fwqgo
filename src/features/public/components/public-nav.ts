/**
 * 前台导航的**唯一数据源**：桌面下拉与移动抽屉共用这一份结构，各自只负责渲染差异。
 *
 * 此前两边是两份独立定义（文案、href、层级都重复），已经漂移：
 *
 * - 英文「最新文章」桌面写 `Journal`、移动写 `Latest articles`；
 * - 分类链接的拼法两处各写一遍（桌面内联模板串、移动一个 `categoryHref()`）；
 * - 「选购工具」两项的标题与描述也各写一遍。
 *
 * 所以这里承担三件事：**导航结构**、**URL 拼法**、**当前页匹配规则**。
 * 调用方只管怎么渲染，不用再拼路径、也不用按 href 形态去猜「我在哪一页」。
 * 文案仍然从 `header-copy.ts` 取，本文件里不出现裸字符串。
 */

import {
  publicArticleCategoryDescription,
  publicArticleCategoryName,
} from "@/features/shared/lib/public-article-category";

import type { HeaderCopy, PublicLanguage } from "./header-copy";

/** 导航里的一个链接。`description` 只在桌面的下拉面板里显示。 */
export type PublicNavLink = {
  label: string;
  href: string;
  description?: string | null;
  /**
   * 当前路径命中其中任一前缀时，这一项视为「当前页」。
   *
   * 规则放在数据层而不是让渲染组件按 href 形态去猜，因为两者对不上：
   * 「服务器分类」这一组的 href 指向第一个具体分类，但要匹配的是整个
   * `/fwq/<分类>/page/N` 形态；「最新文章」反过来要排除分类页，只能匹配
   * `/fwq/page/`。这些差异只有数据层知道。
   *
   * 不填表示这一项不参与高亮（比如下拉面板里的子项 —— 用户看不到它，高亮无意义）。
   */
  matchPrefixes?: readonly string[];
};

export type PublicNavModel = {
  /** 首页入口。 */
  home: PublicNavLink;
  /** 顶层直链。 */
  latest: PublicNavLink;
  /** 提炼到二级频道条直显的 6 个核心资讯频道。 */
  featuredCategories: PublicNavLink[];
  /** 动态分类（来自数据库，全部有稿分类）。 */
  categories: PublicNavLink[];
  search: PublicNavLink;
  advertise: PublicNavLink;
};

/** 顶栏优先直显的频道 slug 顺序（按中文 slug 匹配，不依赖固定 ID）。 */
const FEATURED_CATEGORY_SLUG_ORDER = [
  "server-reviews",
  "promotions",
  "usa-vps",
  "hk-vps",
  "isp-vps",
  "cheap-vps",
  "zztj",
] as const;

/** 语言前缀：英文站在 `/en` 下，中文站在根路径。 */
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

  const activeCategories = categories.filter((category) =>
    language === "en"
      ? (category.enPublishedPostCount ?? 0) > 0
      : (category.zhPublishedPostCount ?? 0) > 0,
  );

  const toNavLink = (
    category: (typeof activeCategories)[number],
  ): PublicNavLink => {
    const englishSlug = category.enSlug?.trim()
      ? category.enSlug.trim()
      : category.slug;
    const slug = language === "en" ? englishSlug : category.slug;

    return {
      label:
        language === "en"
          ? publicArticleCategoryName(category, "en")
          : category.name,
      href: `${prefix}/fwq/${encodeURIComponent(slug)}/page/1`,
      description:
        language === "en"
          ? publicArticleCategoryDescription(
              { ...category, description: category.description ?? null },
              "en",
            )
          : (category.description ?? null),
      matchPrefixes: [`${prefix}/fwq/${encodeURIComponent(slug)}/page/`],
    };
  };

  const allCategoryLinks = activeCategories.map(toNavLink);

  const pickedFeatured: PublicNavLink[] = [];
  const pickedHrefs = new Set<string>();
  for (const preferredSlug of FEATURED_CATEGORY_SLUG_ORDER) {
    if (pickedFeatured.length >= 6) break;
    const found = activeCategories.find((c) => c.slug === preferredSlug);
    if (!found) continue;
    const link = toNavLink(found);
    if (pickedHrefs.has(link.href)) continue;
    pickedFeatured.push(link);
    pickedHrefs.add(link.href);
  }
  for (const link of allCategoryLinks) {
    if (pickedFeatured.length >= 6) break;
    if (pickedHrefs.has(link.href)) continue;
    pickedFeatured.push(link);
    pickedHrefs.add(link.href);
  }

  return {
    home: {
      label: copy.homeNavLabel,
      href: language === "en" ? "/en" : "/",
    },
    latest: {
      label: copy.latestArticles,
      href: `${prefix}/fwq/page/1`,
      // 只匹配 `/fwq/page/N`；分类页是 `/fwq/<slug>/page/N`，不能命中这里。
      matchPrefixes: [`${prefix}/fwq/page/`],
    },
    featuredCategories: pickedFeatured,
    categories: allCategoryLinks,
    search: {
      label: copy.searchLabel,
      // `searchHref` 带查询串（英文站是 `/search?lang=en`），匹配时要去掉它。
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
