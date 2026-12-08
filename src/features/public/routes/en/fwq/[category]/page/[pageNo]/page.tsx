import {
  resolveCategoryPage,
  taxonomyPageMetadata,
} from "@/features/public/lib/taxonomy-page";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";

import {
  getLatestPostsForSidebar,
  getPostsWithTagsByCategoryId,
} from "@/features/public/data/post";
import { getActiveHomepageSlots } from "@/server/homepage/homepage-slots";
import ArticleCard from "@/features/public/components/article-card";
import { EditorialArchiveSidebar } from "@/features/public/components/editorial-archive-sidebar";
import Footer from "@/features/public/components/footer";
import Header from "@/features/public/components/header";
import PageCard from "@/features/public/components/page-card";
import { PaginationComponent } from "@/features/shared/components/pagination";
import { jsonLdScriptContent } from "@fwqgo/core/utils";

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
  const state = await resolveCategoryPage(params.category, params.pageNo, "en");
  return taxonomyPageMetadata({ ...state, kind: "category", language: "en" });
}

async function CategoryPageContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ category: string; pageNo: string }>;
}) {
  await connection();

  const params = await paramsPromise;
  const {
    taxonomy: category,
    pageNo,
    totalCount,
    totalPage,
  } = await resolveCategoryPage(params.category, params.pageNo, "en");

  const [{ data: posts, error: postsError }, { data: latestPosts }, adSlots] =
    await Promise.all([
      getPostsWithTagsByCategoryId(category.id, pageNo, "en"),
      getLatestPostsForSidebar("en"),
      getActiveHomepageSlots("en"),
    ]);

  if (postsError) throw new Error(postsError);
  if (!posts) notFound();
  const pageDescription =
    category.description ??
    `${category.name} server deals, VPS reviews, and buying guides.`;
  const pageUrl = `${getSiteUrl()}/en/fwq/${encodeURIComponent(category.slug)}/page/${pageNo}`;
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.name,
    description: pageDescription,
    url: pageUrl,
    inLanguage: "en",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: posts.length,
      itemListElement: posts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${getSiteUrl()}/en/fwq/posts/${encodeURIComponent(post.slug)}`,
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
        <PageCard
          kind="Channel"
          name={category.name}
          description={pageDescription}
          totalCount={totalCount ?? 0}
          pageNo={pageNo}
          language="en"
        />
        <div>
          {posts.length > 0 ? (
            posts.map((post, index) => (
              <ArticleCard
                key={post.id}
                post={post}
                language="en"
                headingLevel={2}
                priority={index === 0}
              />
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border/70 bg-muted/20 p-8 text-center text-sm text-muted-foreground">
              No published English articles in this category yet.
            </div>
          )}
        </div>
        <PaginationComponent
          newTab
          pageNo={pageNo}
          totalPage={totalPage}
          basePath={`/en/fwq/${encodeURIComponent(category.slug)}`}
          language="en"
        />
      </div>

      <EditorialArchiveSidebar
        language="en"
        latestPosts={latestPosts ?? []}
        adSlots={adSlots}
      />
    </div>
  );
}

export default function EnglishCategoryPage(props: {
  params: Promise<{ category: string; pageNo: string }>;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header language="en" />
      <main
        id="main-content"
        className="container mx-auto flex-1 py-6 md:py-9"
      >
        <Suspense
          fallback={
            <div className="rounded-lg border border-border/70 bg-muted/20 p-6 text-sm text-muted-foreground">
              Loading category articles...
            </div>
          }
        >
          <CategoryPageContent paramsPromise={props.params} />
        </Suspense>
      </main>
      <Footer language="en" />
    </div>
  );
}
