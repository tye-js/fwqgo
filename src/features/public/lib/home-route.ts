import type { Metadata } from "next";

import {
  getHomepageFallbackPromotions,
  getHomepagePostsWithTags,
  getHomepageSidebarData,
} from "@/features/public/data/post";
import { getSiteSeoConfig } from "@/features/shared/data/site-seo";
import { getActiveHomepageSlots } from "@/server/homepage/homepage-slots";
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  getSiteUrl,
} from "@/features/public/lib/site-structured-data";
import { jsonLdScriptContent } from "@fwqgo/core/utils";

export async function buildHomepageMetadata(
  language: "zh" | "en",
): Promise<Metadata> {
  const { data } = await getSiteSeoConfig(language);
  const siteUrl = getSiteUrl();
  const pageUrl = language === "en" ? `${siteUrl}/en` : siteUrl;

  return {
    title: data.title,
    description: data.description,
    keywords: data.keywords,
    alternates: {
      canonical: pageUrl,
      languages: {
        "zh-CN": siteUrl,
        en: `${siteUrl}/en`,
        "x-default": siteUrl,
      },
      types: {
        "application/rss+xml": "/feed.xml",
      },
    },
    openGraph: {
      title: data.title,
      description: data.description,
      url: pageUrl,
      siteName: data.siteName,
    },
  };
}

export async function loadHomepageData(language: "zh" | "en") {
  const [{ data: posts }, { data: sidebarData }, homepageSlots] =
    await Promise.all([
      getHomepagePostsWithTags(language),
      getHomepageSidebarData(language),
      getActiveHomepageSlots(language),
    ]);
  const hasSidebarSlot = homepageSlots.some(
    (slot) => slot.placement === "sidebar",
  );
  const promotedPosts = hasSidebarSlot
    ? []
    : await getHomepageFallbackPromotions(language);

  return { posts, sidebarData, homepageSlots, promotedPosts };
}

export function buildHomepageJsonLd(
  language: "zh" | "en",
  seo: { siteName: string; description: string },
) {
  return jsonLdScriptContent([
    buildWebSiteJsonLd({
      language,
      name: seo.siteName,
      description: seo.description,
    }),
    buildOrganizationJsonLd({ name: seo.siteName }),
  ]);
}
