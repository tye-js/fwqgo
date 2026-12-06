import type { Metadata } from "next";
import { cacheLife } from "next/cache";

import { AboutPage, type AboutStats } from "@/features/public/components/about-page";
import Footer from "@/features/public/components/footer";
import Header from "@/features/public/components/header";
import { getPublishedPostCount } from "@/features/public/data/post";
import {
  trustPageAlternates,
  trustPagePath,
  type PublicLanguage,
} from "@/features/public/lib/site-contact";
import {
  buildOrganizationJsonLd,
  getSiteUrl,
} from "@/features/public/lib/site-structured-data";
import { getTrustDocument } from "@/features/public/lib/trust-pages";
import { cacheTags, tagCache } from "@fwqgo/cache/tags";
import { isDatabaseFreeBuild } from "@fwqgo/core/build-verification";
import { jsonLdScriptContent } from "@fwqgo/core/utils";

async function loadAboutStats(language: PublicLanguage): Promise<AboutStats> {
  "use cache";
  cacheLife({ stale: 900, revalidate: 3600, expire: 86_400 });
  tagCache(cacheTags.posts);
  if (isDatabaseFreeBuild()) return {};

  const posts = await getPublishedPostCount(language).catch(() => null);

  return {
    postCount: posts?.data,
  };
}

export function createAboutRoute(language: PublicLanguage) {
  async function generateMetadata(): Promise<Metadata> {
    const doc = getTrustDocument("about", language);
    const siteUrl = getSiteUrl();
    const canonicalUrl = `${siteUrl}${trustPagePath("about", language)}`;

    return {
      title: doc.seoTitle,
      description: doc.description,
      alternates: {
        canonical: canonicalUrl,
        languages: trustPageAlternates("about", siteUrl),
      },
      robots: { index: true, follow: true },
      openGraph: {
        type: "website",
        title: doc.seoTitle,
        description: doc.description,
        url: canonicalUrl,
        siteName: language === "en" ? "fwqgo" : "服务器go",
      },
    };
  }

  async function AboutRoute() {
    const stats = await loadAboutStats(language);

    return (
      <div className="flex min-h-dvh flex-col bg-background">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScriptContent(buildOrganizationJsonLd()),
          }}
        />
        <Header language={language} />
        <AboutPage language={language} stats={stats} />
        <Footer language={language} />
      </div>
    );
  }

  return { generateMetadata, Page: AboutRoute };
}
