import {
  resolveCategoryPage,
  taxonomyPageMetadata,
} from "@/features/public/lib/taxonomy-page";
import {
  getPostsWithTagsByCategoryId,
  getLatestPostsForSidebar,
} from "@/features/public/data/post";
import { getActiveHomepageSlots } from "@/server/homepage/homepage-slots";
import ArticleCard from "@/features/public/components/article-card";
import { EditorialArchiveSidebar } from "@/features/public/components/editorial-archive-sidebar";
import PageCard from "@/features/public/components/page-card";
import { PaginationComponent } from "@/features/shared/components/pagination";
import { jsonLdScriptContent } from "@fwqgo/core/utils";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_URL ?? "https://fwqgo.com").replace(
    /\/+$/,
    "",
  );
}

export async function generateMetadata(props: {
  params: Promise<{ category: string; pageNo: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const state = await resolveCategoryPage(params.category, params.pageNo, "zh");
  return taxonomyPageMetadata({ ...state, kind: "category", language: "zh" });
}

const CategoryPageContent = async ({
  paramsPromise,
}: {
  paramsPromise: Promise<{ category: string; pageNo: string }>;
}) => {
  await connection();

  const params = await paramsPromise;
  const {
    taxonomy: category,
    pageNo,
    totalCount,
    totalPage,
  } = await resolveCategoryPage(params.category, params.pageNo, "zh");

  const [{ data: posts, error: postsError }, { data: latestPosts }, adSlots] =
    await Promise.all([
      getPostsWithTagsByCategoryId(category.id, pageNo),
      getLatestPostsForSidebar(),
      getActiveHomepageSlots("zh"),
    ]);

  const categoryInfo = {
    kind: "频道归档",
    name: category.name,
    description:
      category.description ??
      `${category.name}相关的服务器实测、网络线路报告与优惠资讯聚合。`,
    totalCount: totalCount ?? 0,
    pageNo,
  };
  if (postsError) throw new Error(postsError);
  if (!posts) notFound();
  const pageUrl = `${getSiteUrl()}/fwq/${encodeURIComponent(category.slug)}/page/${pageNo}`;
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: categoryInfo.name,
    description: categoryInfo.description,
    url: pageUrl,
    // 英文侧（`routes/en/...`）一直有 inLanguage，中文侧此前漏了 —— 两种语言都要声明。
    inLanguage: "zh-CN",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: posts.length,
      itemListElement: posts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${getSiteUrl()}/fwq/posts/${encodeURIComponent(post.slug)}`,
        name: post.title,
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
        {category && <PageCard {...categoryInfo} />}
        <div>
          {posts.length > 0 ? (
            posts.map((post, index) => (
              <ArticleCard
                key={post.id}
                post={post}
                headingLevel={2}
                priority={index === 0}
              />
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border/70 bg-muted/20 p-8 text-center text-sm text-muted-foreground">
              当前分类下还没有已发布文章。
            </div>
          )}
        </div>
        <PaginationComponent
          newTab
          pageNo={pageNo}
          totalPage={totalPage}
          basePath={`/fwq/${encodeURIComponent(category.slug)}`}
        />
      </div>

      <EditorialArchiveSidebar
        language="zh"
        latestPosts={latestPosts ?? []}
        adSlots={adSlots}
      />
    </div>
  );
};

export default function CategoryPage(props: {
  params: Promise<{ category: string; pageNo: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-border/70 bg-muted/20 p-6 text-sm text-muted-foreground">
          正在加载分类文章...
        </div>
      }
    >
      <CategoryPageContent paramsPromise={props.params} />
    </Suspense>
  );
}
