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
  return buildHomepageMetadata("zh");
}

async function HomeContent() {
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
  const data = await loadHomepageData("zh");
  return <PublicHomePage language="zh" {...data} />;
}

export default async function Home() {
  const seoPromise = getSiteSeoConfig("zh");
  const content = await HomeContent();
  const { data: seo } = await seoPromise;
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildHomepageJsonLd("zh", seo) }}
      />
      <Header language="zh" />
      {content}
      <Footer language="zh" />
    </div>
  );
}
