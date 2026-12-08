import {
  resolveTagPage,
  taxonomyPageMetadata,
} from "@/features/public/lib/taxonomy-page";
import { getPublicPageCount } from "@fwqgo/core/public-content-policy";
import { getPostsWithTagsByTagSlug } from "@/features/public/data/tag";
import { getLatestPostsForSidebar } from "@/features/public/data/post";
import { getActiveHomepageSlots } from "@/server/homepage/homepage-slots";
import ArticleCard from "@/features/public/components/article-card";
import { EditorialArchiveSidebar } from "@/features/public/components/editorial-archive-sidebar";
import PageCard from "@/features/public/components/page-card";
import { PaginationComponent } from "@/features/shared/components/pagination";
import { decodeSlug, jsonLdScriptContent } from "@fwqgo/core/utils";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_URL ?? "https://fwqgo.com").replace(
    /\/+$/,
    "",
  );
}

export async function generateMetadata(props: {
  params: Promise<{ tagSlug: string; pageNo: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const state = await resolveTagPage(params.tagSlug, params.pageNo, "zh");
  return taxonomyPageMetadata({ ...state, kind: "tag", language: "zh" });
}

async function TagPageContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ tagSlug: string; pageNo: string }>;
}) {
  const params = await paramsPromise;
  const { pageNo } = await resolveTagPage(params.tagSlug, params.pageNo, "zh");
  const decodedTagSlug = decodeSlug(params.tagSlug);

  const { data: postsWithTag, error } = await getPostsWithTagsByTagSlug(
    decodedTagSlug,
    pageNo,
  );
  if (error) throw new Error(error);
  if (!postsWithTag?.posts) {
    notFound();
  }

  const cardInfo = {
    kind: "标签专题",
    name: postsWithTag.name,
    description:
      postsWithTag.description ??
      `围绕「${postsWithTag.name}」整理的服务器实测测评、线路报告与高性价比优惠动态。`,
    totalCount: postsWithTag.totalCount ?? 0,
    pageNo: postsWithTag.pageNo,
  };
  const posts = postsWithTag.posts;
  const totalPage = getPublicPageCount(postsWithTag.totalCount ?? 0);

  if (postsWithTag.pageNo > totalPage) {
    notFound();
  }
  const [{ data: latestPosts }, adSlots] = await Promise.all([
    getLatestPostsForSidebar(),
    getActiveHomepageSlots("zh"),
  ]);
  const pageSlug = postsWithTag.slug ?? decodedTagSlug;
  const pageUrl = `${getSiteUrl()}/fwq/tags/${encodeURIComponent(pageSlug)}/page/${postsWithTag.pageNo}`;
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: cardInfo.name,
    description: cardInfo.description,
    url: pageUrl,
    // 英文侧（`routes/en/...`）一直有 inLanguage，中文侧此前漏了 —— 两种语言都要声明。
    inLanguage: "zh-CN",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: posts.length,
      itemListElement: posts.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${getSiteUrl()}/fwq/posts/${encodeURIComponent(item.post.slug)}`,
        name: item.post.title,
      })),
    },
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScriptContent(collectionJsonLd),
        }}
      />
      <div className="min-w-0 space-y-6">
        <PageCard {...cardInfo} variant="compact" />
        <div>
          {posts.length > 0 ? (
            posts.map((post, index) => (
              <ArticleCard
                key={post.post.id}
                post={post.post}
                excludedTagSlug={pageSlug}
                headingLevel={2}
                priority={index === 0}
              />
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border/70 bg-muted/20 p-8 text-center text-sm text-muted-foreground">
              当前标签下还没有已发布文章。
            </div>
          )}
        </div>
        <PaginationComponent
          newTab
          pageNo={postsWithTag.pageNo}
          totalPage={totalPage}
          basePath={`/fwq/tags/${encodeURIComponent(pageSlug)}`}
        />
      </div>

      <EditorialArchiveSidebar
        language="zh"
        latestPosts={latestPosts ?? []}
        adSlots={adSlots}
      />
    </div>
  );
}

export default function TagPage(props: {
  params: Promise<{ tagSlug: string; pageNo: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-border/70 bg-muted/20 p-6 text-sm text-muted-foreground">
          正在加载标签文章...
        </div>
      }
    >
      <TagPageContent paramsPromise={props.params} />
    </Suspense>
  );
}
