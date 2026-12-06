import { PublicTaxonomyLink } from "@/features/public/components/public-taxonomy-link";
import {
  getAdjacentPublishedPosts,
  getLatestPostsForSidebar,
  getPostsWithTagsByCategoryId,
  getRecommendedPosts,
} from "@/features/public/data/post";

import { resolveServerOfferAvailability } from "@fwqgo/core/server-offer-status";
import {
  jsonLdScriptContent,
  normalizeDecodedSlug,
  toAbsoluteHttpUrl,
} from "@fwqgo/core/utils";
import Link from "@/features/public/components/public-link";
import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ArrowRight,
  ChevronRight,
  Languages,
  SquareLibrary,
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
import { RelatedServerOfferCards } from "@/features/public/components/related-server-offer-cards";
import {
  ArticleRelatedKnowledge,
  ArticleRelatedSidebar,
} from "@/features/public/components/article-related-links";
import { ArticleCategoryPosts } from "@/features/public/components/article-category-posts";
import { ArticlePrevNext } from "@/features/public/components/article-prev-next";
import { LatestPostsSidebar } from "@/features/public/components/latest-posts-sidebar";
import { WebmasterStatement } from "@/features/public/components/webmaster-statement";
import { ArticleShareActions } from "@/features/public/components/article-share-actions";
import { AdSlotZone } from "@/features/public/components/ad-slot-zone";
import { getActiveHomepageSlots } from "@/server/homepage/homepage-slots";
import { notFound } from "next/navigation";
import {
  getRelatedServerOffersForPost,
  offerTopics,
} from "@/server/offers/server-offers";
import {
  isSupportedServerOfferCurrency,
  parseServerOfferAmount,
} from "@fwqgo/core/server-offer-price";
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

async function RelatedOffersSection({
  postId,
  tagNames,
}: {
  postId: number;
  tagNames: string[];
}) {
  const relatedOffers = await getRelatedServerOffersForPost({
    postId,
    tagNames,
  });
  const directOffers = relatedOffers.filter(
    (offer) => offer.sourcePostId === postId,
  );
  const inferredOffers = relatedOffers.filter(
    (offer) => offer.sourcePostId !== postId,
  );
  const offerJsonLd = relatedOffers.slice(0, 6).flatMap((offer) => {
    const purchaseUrl = toAbsoluteHttpUrl(offer.purchaseUrl, getSiteUrl());
    const price = parseServerOfferAmount(offer.priceAmount);
    const currency = offer.currency?.trim().toUpperCase();
    if (
      !purchaseUrl ||
      price === null ||
      price <= 0 ||
      !isSupportedServerOfferCurrency(currency)
    ) {
      return [];
    }

    return {
      "@context": "https://schema.org",
      "@type": "Product",
      name: offer.title,
      brand: offer.providerName
        ? {
            "@type": "Brand",
            name: offer.providerName,
          }
        : undefined,
      category: "VPS and Server Hosting",
      description: [offer.region, offer.lineType, offer.promoCode]
        .filter(Boolean)
        .join(" / "),
      offers: {
        "@type": "Offer",
        url: purchaseUrl,
        price: String(price),
        priceCurrency: currency,
        availability: resolveServerOfferAvailability(offer.status),
      },
    };
  });

  if (relatedOffers.length === 0) return null;

  return (
    <>
      {offerJsonLd.length > 0 ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScriptContent(offerJsonLd),
          }}
        />
      ) : null}
      <div className="space-y-8">
        {directOffers.length > 0 ? (
          <RelatedServerOfferCards
            title="本文套餐速览"
            description="正文中提取的套餐，购买前请再次核对库存和续费价格。"
            offers={directOffers}
            compact
          />
        ) : null}
        {inferredOffers.length > 0 ? (
          <RelatedServerOfferCards
            title="同主题服务器套餐"
            description="根据本文标签、地区和线路匹配的其他可购买套餐。"
            offers={inferredOffers}
          />
        ) : null}
      </div>
    </>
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
  const { post, contentHtml, tocItems, internalLinks, relatedPostLinks, seo } =
    presentation;
  const matchedTopics = offerTopics.filter((topic) => {
    const text = `${post.title} ${post.description ?? ""} ${post.tags
      .map((tag) => tag.tag.name)
      .join(" ")}`;
    return topic.keywords.some((keyword) =>
      text.toLowerCase().includes(keyword.toLowerCase()),
    );
  });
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
          <div className="space-y-5">
            <section className="public-panel overflow-hidden">
              <div className="portal-section-header">
                <h2 className="portal-section-heading">赞助推荐</h2>
              </div>
              <div className="p-3.5">
                <AdSlotZone
                  placement="article_sidebar"
                  slots={adSlots}
                  layout="sidebar-stack"
                  language="zh"
                  testId="article-sidebar-ads"
                />
              </div>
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

          <div
            className={`${ARTICLE_PROSE_CLASS_NAME} mt-8`}
            dangerouslySetInnerHTML={{ __html: contentHtml }}
          />

          <div className="mt-8 space-y-8">
            {/* 文章正文下方高转化广告位：支持无限条扩展 */}
            <AdSlotZone
              placement="article_in_content"
              slots={adSlots}
              layout="in-feed"
              language="zh"
              testId="article-in-content-ads"
              heading="精选服务器推荐"
            />

            <Suspense fallback={null}>
              <RelatedOffersSection
                postId={post.id}
                tagNames={post.tags.map((tag) => tag.tag.name)}
              />
            </Suspense>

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

            <ArticleRelatedKnowledge links={internalLinks.relatedKnowledge} />

            {post.tags.length > 0 ? (
              <section className="border-t border-border/70 pt-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Tags className="size-4 text-primary" aria-hidden="true" />
                  本文标签
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  {post.tags.map((tag) =>
                    tag.tag.publiclyIndexable ? (
                      <Link
                        key={tag.tag.id}
                        href={`/fwq/tags/${encodeURIComponent(tag.tag.slug)}/page/1`}
                        prefetch={false}
                        className="inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        #{tag.tag.name}
                      </Link>
                    ) : (
                      <span
                        key={tag.tag.id}
                        className="inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-muted-foreground"
                      >
                        #{tag.tag.name}
                      </span>
                    ),
                  )}
                </div>
              </section>
            ) : null}

            {matchedTopics.length > 0 ? (
              <section className="border-t border-border/70 pt-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <SquareLibrary
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  继续浏览服务器专题
                </div>
                <div className="mt-2 grid sm:grid-cols-2 sm:gap-x-5">
                  {matchedTopics.map((topic) => (
                    <Link
                      key={topic.slug}
                      href={`/servers/${encodeURIComponent(topic.slug)}`}
                      prefetch={false}
                      className="group flex min-h-11 items-center justify-between gap-3 border-b border-border/60 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      {topic.title}
                      <ArrowRight
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                  <Link
                    href="/servers"
                    prefetch={false}
                    className="group flex min-h-11 items-center justify-between gap-3 border-b border-border/60 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    全部服务器比价
                    <ArrowRight
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </section>
            ) : null}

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
