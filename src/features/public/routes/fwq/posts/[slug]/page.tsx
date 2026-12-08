import { PublicTaxonomyLink } from "@/features/public/components/public-taxonomy-link";
import {
  getAdjacentPublishedPosts,
  getLatestPostsForSidebar,
  getPostsWithTagsByCategoryId,
  getRecommendedPosts,
} from "@/features/public/data/post";

import {
  jsonLdScriptContent,
  normalizeDecodedSlug,
} from "@fwqgo/core/utils";
import Link from "@/features/public/components/public-link";
import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ChevronRight,
  Languages,
  Tags,
} from "lucide-react";
import {
  ARTICLE_PROSE_CLASS_NAME,
  ArticleDetailHeader,
  ArticlePublicationMeta,
  ArticleMobileToc,
  ArticleDetailLayout,
  ArticleTocSidebar,
} from "@/features/public/components/article-detail";
import { PostViewCount } from "@/features/public/components/post-view-count";
import { ArticleRelatedSidebar } from "@/features/public/components/article-related-links";
import { ArticleCategoryPosts } from "@/features/public/components/article-category-posts";
import { ArticlePrevNext } from "@/features/public/components/article-prev-next";
import { LatestPostsSidebar } from "@/features/public/components/latest-posts-sidebar";
import { WebmasterStatement } from "@/features/public/components/webmaster-statement";
import { ArticleProseBody } from "@/features/public/components/article-prose-body";
import { ArticleShareActions } from "@/features/public/components/article-share-actions";
import { AdSlotZone } from "@/features/public/components/ad-slot-zone";
import { getActiveHomepageSlots } from "@/server/homepage/homepage-slots";
import { notFound } from "next/navigation";
import { getChineseArticlePresentation } from "@/features/public/lib/article-presentation";
import {
  getPublicArticleStaticParams,
  isPublicArticleStaticParamsPlaceholder,
} from "@/features/public/lib/article-static-params";
import type { PublicArticleInternalLink } from "@/server/posts/internal-links";

function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_URL ?? "https://fwqgo.com").replace(
    /\/+$/,
    "",
  );
}

function toFallbackRelatedPostLinks(
  posts: Array<{ id: number; title: string; slug: string }>,
) {
  return posts.map((post, index): PublicArticleInternalLink => ({
    id: -post.id,
    targetKey: `legacy-post:${post.id}`,
    targetType: "post",
    placement: "related_post",
    title: post.title,
    description: null,
    href: `/fwq/posts/${encodeURIComponent(post.slug)}`,
    anchorText: null,
    occurrenceIndex: 0,
    score: Math.max(1, 10 - index),
    reason: "推荐标签匹配",
  }));
}

async function FallbackRelatedPosts({
  postId,
  recommendedTagId,
}: {
  postId: number;
  recommendedTagId: number | null;
}) {
  if (!recommendedTagId) return null;
  const result = await getRecommendedPosts(recommendedTagId, postId);
  return (
    <ArticleRelatedSidebar
      links={toFallbackRelatedPostLinks(result.data ?? [])}
    />
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = normalizeDecodedSlug(slug);
  if (!decodedSlug || isPublicArticleStaticParamsPlaceholder(decodedSlug))
    notFound();
  const presentation = await getChineseArticlePresentation(decodedSlug);
  if (!presentation) notFound();
  return presentation.seo.metadata;
}

export async function generateStaticParams() {
  return getPublicArticleStaticParams("zh");
}

async function PostPageContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const params = await paramsPromise;
  const decodedSlug = normalizeDecodedSlug(params.slug);
  if (!decodedSlug) {
    notFound();
  }

  if (isPublicArticleStaticParamsPlaceholder(decodedSlug)) notFound();
  const presentation = await getChineseArticlePresentation(decodedSlug);
  if (!presentation) notFound();
  const { post, contentHtml, tocItems, relatedPostLinks, seo } = presentation;
  const articleUrl = seo.articleUrl;
  const categoryUrl = `/fwq/${encodeURIComponent(post.categorySlug)}/page/1`;

  // 附加模块都是已缓存读，跟着正文一起进 ISR，不额外增加回源次数。
  const [
    latestPostsResult,
    adjacentPostsResult,
    categoryPostsResult,
    adSlots,
  ] = await Promise.all([
    getLatestPostsForSidebar(),
    getAdjacentPublishedPosts(post.id),
    getPostsWithTagsByCategoryId(post.categoryId, 1),
    getActiveHomepageSlots("zh"),
  ]);
  const latestPosts = latestPostsResult.data ?? [];
  const [previousPost, nextPost] = adjacentPostsResult.data;
  const categoryPosts = (categoryPostsResult.data ?? []).filter(
    (item) => item.id !== post.id,
  );

  const blogPostingJsonLd = seo.jsonLd;
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "首页",
        item: getSiteUrl(),
      },
      ...(post.categoryPubliclyIndexable
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: post.categoryName,
              item: `${getSiteUrl()}${categoryUrl}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: post.categoryPubliclyIndexable ? 3 : 2,
        name: post.title,
        item: articleUrl,
      },
    ],
  };
  return (
    <div className="space-y-5 pb-10 pt-2 md:pt-4">
      {/* 文章页顶部横幅广告位：支持无限条横幅平铺 */}
      <AdSlotZone
        placement="article_top"
        slots={adSlots}
        layout="banner-strip"
        language="zh"
        testId="article-top-ads"
      />

      <ArticleDetailLayout
        toc={
          tocItems.length > 0 ? (
            <ArticleTocSidebar items={tocItems} label="本文目录" />
          ) : null
        }
        latest={
          <div className="space-y-8 xl:border-l xl:border-border/75 xl:pl-6">
            <section>
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-border/75 pb-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
                  赞助推荐
                </h2>
                <Link
                  href="/contact"
                  prefetch={false}
                  className="inline-flex min-h-11 items-center text-xs font-medium text-muted-foreground hover:text-primary"
                >
                  投放
                </Link>
              </div>
              <AdSlotZone
                placement="article_sidebar"
                slots={adSlots}
                layout="sidebar-stack"
                language="zh"
                testId="article-sidebar-ads"
              />
            </section>
            {latestPosts.length > 0 ? (
              <LatestPostsSidebar posts={latestPosts} variant="compact" />
            ) : null}
          </div>
        }
      >
        <article className="article-reading-surface">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: jsonLdScriptContent([
                blogPostingJsonLd,
                breadcrumbJsonLd,
              ]),
            }}
          />
          <ArticleDetailHeader
            eyebrow={
              <nav
                aria-label="面包屑"
                className="flex min-w-0 flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
              >
                <Link
                  href="/"
                  className="inline-flex min-h-11 items-center hover:text-primary"
                >
                  首页
                </Link>
                <ChevronRight className="size-3.5 shrink-0" aria-hidden />
                <PublicTaxonomyLink
                  indexable={post.categoryPubliclyIndexable}
                  href={categoryUrl}
                  className="inline-flex min-h-11 min-w-0 max-w-full items-center break-words hover:text-primary"
                >
                  {post.categoryName}
                </PublicTaxonomyLink>
              </nav>
            }
            title={post.title}
            description={seo.description}
            meta={
              <>
                <ArticlePublicationMeta
                  publishedTime={seo.publishedTime}
                  modifiedTime={seo.modifiedTime}
                />
                <PostViewCount slug={decodedSlug} initialViews={post.views} />
                {post.enSlug ? (
                  <Link
                    href={`/en/fwq/posts/${encodeURIComponent(post.enSlug)}`}
                    prefetch={false}
                    className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-sm font-medium text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Languages className="size-4" aria-hidden="true" />
                    English
                  </Link>
                ) : null}
              </>
            }
            actions={
              <ArticleShareActions title={post.title} url={articleUrl} />
            }
          />

          {/* 窄屏没有右栏，目录改成正文上方的折叠块。 */}
          <div className="mt-6">
            <ArticleMobileToc items={tocItems} label="本文目录" />
          </div>

          <ArticleProseBody language="zh">
            <div
              className={`${ARTICLE_PROSE_CLASS_NAME} mt-8`}
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />
          </ArticleProseBody>

          <div className="mt-8 space-y-8">
            {post.tags.length > 0 ? (
              <section
                aria-label="本文标签"
                className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-5"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <Tags className="size-3.5 text-primary" aria-hidden="true" />
                  标签：
                </span>
                {post.tags.map((tag) =>
                  tag.tag.publiclyIndexable ? (
                    <Link
                      key={tag.tag.id}
                      href={`/fwq/tags/${encodeURIComponent(tag.tag.slug)}/page/1`}
                      prefetch={false}
                      className="inline-flex min-h-11 items-center rounded-full border border-border/80 bg-muted/40 px-3 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      #{tag.tag.name}
                    </Link>
                  ) : (
                    <span
                      key={tag.tag.id}
                      className="inline-flex min-h-11 items-center rounded-full border border-border/60 bg-muted/25 px-3 text-xs font-medium text-muted-foreground"
                    >
                      #{tag.tag.name}
                    </span>
                  ),
                )}
              </section>
            ) : null}

            {/* 文章正文下方高转化广告位：支持无限条扩展 */}
            <AdSlotZone
              placement="article_in_content"
              slots={adSlots}
              layout="in-feed"
              language="zh"
              testId="article-in-content-ads"
              heading="精选服务器推荐"
            />

            {relatedPostLinks.length > 0 ? (
              <ArticleRelatedSidebar links={relatedPostLinks} />
            ) : (
              <Suspense fallback={null}>
                <FallbackRelatedPosts
                  postId={post.id}
                  recommendedTagId={post.recommendedTagId}
                />
              </Suspense>
            )}

            <ArticleCategoryPosts
              posts={categoryPosts}
              categoryName={post.categoryName}
              categoryHref={categoryUrl}
            />

            <ArticlePrevNext
              previous={previousPost}
              next={nextPost}
              language="zh"
            />

            {/* 文章页底部通栏广告区：多列网格，无数量上限 */}
            <AdSlotZone
              placement="article_bottom"
              slots={adSlots}
              layout="grid"
              language="zh"
              testId="article-bottom-ads"
              heading="更多合作商家"
            />

            <WebmasterStatement />
          </div>
        </article>
      </ArticleDetailLayout>
    </div>
  );
}

export default async function PostPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return <PostPageContent paramsPromise={props.params} />;
}
