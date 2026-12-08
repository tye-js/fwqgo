import {
  resolveTagPage,
  taxonomyPageMetadata,
} from "@/features/public/lib/taxonomy-page";
import { getPublicPageCount } from "@fwqgo/core/public-content-policy";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { getPostsWithTagsByTagSlug } from "@/features/public/data/tag";
import { getLatestPostsForSidebar } from "@/features/public/data/post";
import { getActiveHomepageSlots } from "@/server/homepage/homepage-slots";
import ArticleCard from "@/features/public/components/article-card";
import { EditorialArchiveSidebar } from "@/features/public/components/editorial-archive-sidebar";
import Footer from "@/features/public/components/footer";
import Header from "@/features/public/components/header";
import PageCard from "@/features/public/components/page-card";
import { PaginationComponent } from "@/features/shared/components/pagination";
import { decodeSlug, jsonLdScriptContent } from "@fwqgo/core/utils";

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
  const state = await resolveTagPage(params.tagSlug, params.pageNo, "en");
  return taxonomyPageMetadata({ ...state, kind: "tag", language: "en" });
}

async function TagPageContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ tagSlug: string; pageNo: string }>;
}) {
  const params = await paramsPromise;
  const { pageNo } = await resolveTagPage(params.tagSlug, params.pageNo, "en");
  const decodedTagSlug = decodeSlug(params.tagSlug);

  const { data: postsWithTag, error } = await getPostsWithTagsByTagSlug(
    decodedTagSlug,
    pageNo,
    "en",
  );

  if (error) throw new Error(error);
  if (!postsWithTag?.posts) {
    notFound();
  }

  const posts = postsWithTag.posts;
  const totalPage = getPublicPageCount(postsWithTag.totalCount ?? 0);

  if (postsWithTag.pageNo > totalPage) {
    notFound();
  }
  const [{ data: latestPosts }, adSlots] = await Promise.all([
    getLatestPostsForSidebar("en"),
    getActiveHomepageSlots("en"),
  ]);
  const pageDescription =
    postsWithTag.description ??
    `${postsWithTag.name} server deals, VPS reviews, and buying guides.`;
  const pageUrl = `${getSiteUrl()}/en/fwq/tags/${encodeURIComponent(postsWithTag.slug)}/page/${postsWithTag.pageNo}`;
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: postsWithTag.name,
    description: pageDescription,
    url: pageUrl,
    inLanguage: "en",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: posts.length,
      itemListElement: posts.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${getSiteUrl()}/en/fwq/posts/${encodeURIComponent(item.post.slug)}`,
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
        <PageCard
          kind="Topic"
          name={postsWithTag.name}
          description={pageDescription}
          totalCount={postsWithTag.totalCount ?? 0}
          pageNo={postsWithTag.pageNo}
          language="en"
          variant="compact"
        />
        <div>
          {posts.length > 0 ? (
            posts.map((post, index) => (
              <ArticleCard
                key={post.post.id}
                post={post.post}
                language="en"
                excludedTagSlug={postsWithTag.slug}
                headingLevel={2}
                priority={index === 0}
              />
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border/70 bg-muted/20 p-8 text-center text-sm text-muted-foreground">
              No published English articles for this tag yet.
            </div>
          )}
        </div>
        <PaginationComponent
          newTab
          pageNo={postsWithTag.pageNo}
          totalPage={totalPage}
          basePath={`/en/fwq/tags/${encodeURIComponent(postsWithTag.slug)}`}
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

export default function EnglishTagPage(props: {
  params: Promise<{ tagSlug: string; pageNo: string }>;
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
              Loading tag articles...
            </div>
          }
        >
          <TagPageContent paramsPromise={props.params} />
        </Suspense>
      </main>
      <Footer language="en" />
    </div>
  );
}
