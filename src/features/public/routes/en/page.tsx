import { cacheLife } from "next/cache";
import { PublicHomePage } from "@/features/public/components/home-page";
import Header from "@/features/public/components/header";
import Footer from "@/features/public/components/footer";
import { getSiteSeoConfig } from "@/features/shared/data/site-seo";
import {
  buildHomepageJsonLd,
  buildHomepageMetadata,
  loadHomepageData,
} from "@/features/public/lib/home-route";
import { cacheTags, tagCache } from "@fwqgo/cache/tags";
import { isDatabaseFreeBuild } from "@fwqgo/core/build-verification";

export async function generateMetadata() {
  return buildHomepageMetadata("en");
}

async function EnglishHomeContent() {
  "use cache";
  // Partial Prefetching 只将 stale >= 5 分钟的缓存纳入页面外壳。
  cacheLife({ stale: 300, revalidate: 300, expire: 3_600 });
  tagCache(
    cacheTags.homepage,
    cacheTags.homepageSlots,
    cacheTags.posts,
    cacheTags.categories,
    cacheTags.tags,
    cacheTags.sidebar,
  );
  // Local verification builds never require a production database.
  if (isDatabaseFreeBuild()) return null;
  const data = await loadHomepageData("en");
  return <PublicHomePage language="en" {...data} />;
}

export default async function EnglishHome() {
  const seoPromise = getSiteSeoConfig("en");
  const content = await EnglishHomeContent();
  const { data: seo } = await seoPromise;
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildHomepageJsonLd("en", seo) }}
      />
      <Header language="en" />
      {content}
      <Footer language="en" />
    </div>
  );
}
