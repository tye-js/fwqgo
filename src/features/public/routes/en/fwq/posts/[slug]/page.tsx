import { PublicTaxonomyLink } from "@/features/public/components/public-taxonomy-link";
import Link from "@/features/public/components/public-link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight, Languages, Tags } from "lucide-react";

import {
  ARTICLE_PROSE_CLASS_NAME,
  ArticleDetailHeader,
  ArticlePublicationMeta,
  ArticleMobileToc,
  ArticleDetailLayout,
  ArticleTocSidebar,
} from "@/features/public/components/article-detail";
import { ArticleShareActions } from "@/features/public/components/article-share-actions";
import { RelatedServerOfferCards } from "@/features/public/components/related-server-offer-cards";
import {
  ArticleRelatedKnowledge,
  ArticleRelatedSidebar,
} from "@/features/public/components/article-related-links";
import { ArticleCategoryPosts } from "@/features/public/components/article-category-posts";
import { ArticlePrevNext } from "@/features/public/components/article-prev-next";
import { LatestPostsSidebar } from "@/features/public/components/latest-posts-sidebar";
import { AdSlotZone } from "@/features/public/components/ad-slot-zone";
import { getActiveHomepageSlots } from "@/server/homepage/homepage-slots";
import {
  getAdjacentPublishedPosts,
  getLatestPostsForSidebar,
  getPostsWithTagsByCategoryId,
} from "@/features/public/data/post";
import { resolveServerOfferAvailability } from "@fwqgo/core/server-offer-status";
import {
  jsonLdScriptContent,
  normalizeDecodedSlug,
  toAbsoluteHttpUrl,
} from "@fwqgo/core/utils";
import { getRelatedServerOffersForPost } from "@/server/offers/server-offers";
import {
  isSupportedServerOfferCurrency,
  parseServerOfferAmount,
} from "@fwqgo/core/server-offer-price";
import { getEnglishArticlePresentation } from "@/features/public/lib/article-presentation";
import {
  getPublicArticleStaticParams,
  isPublicArticleStaticParamsPlaceholder,
} from "@/features/public/lib/article-static-params";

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
    limit: 6,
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
            title="Offers from this article"
            description="Extracted from this article. Confirm stock and renewal terms before purchase."
            offers={directOffers}
            language="en"
            compact
          />
        ) : null}
        {inferredOffers.length > 0 ? (
          <RelatedServerOfferCards
            title="Related server offers"
            description="Other purchasable offers matched by provider, region, and network."
            offers={inferredOffers}
            language="en"
          />
        ) : null}
      </div>
    </>
  );
}

function nonEmptyValue(value: string | null | undefined) {
  const normalized = value?.trim();
  if (!normalized) return undefined;
  return normalized;
}

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = normalizeDecodedSlug(slug);
  if (!decodedSlug || isPublicArticleStaticParamsPlaceholder(decodedSlug))
    notFound();
  const presentation = await getEnglishArticlePresentation(decodedSlug);
  if (!presentation) notFound();
  return presentation.seo.metadata;
}

export async function generateStaticParams() {
  return getPublicArticleStaticParams("en");
}

async function EnglishPostContent({ params }: PageProps) {
  const { slug } = await params;
  const decodedSlug = normalizeDecodedSlug(slug);
  if (!decodedSlug) {
    notFound();
  }

  if (isPublicArticleStaticParamsPlaceholder(decodedSlug)) notFound();
  const presentation = await getEnglishArticlePresentation(decodedSlug);
  if (!presentation) notFound();
  const { post, contentHtml, tocItems, internalLinks, relatedPostLinks, seo } =
    presentation;
  const articleUrl = seo.articleUrl;
  const relatedPostId = post.translationSourcePostId ?? post.id;
  const categorySlug = nonEmptyValue(post.categoryEnSlug) ?? post.categorySlug;
  const categoryName = nonEmptyValue(post.categoryEnName) ?? post.categoryName;
  const categoryUrl = `/en/fwq/${encodeURIComponent(categorySlug)}/page/1`;

  // 附加模块都是已缓存读，跟着正文一起进 ISR，不额外增加回源次数。
  const [
    latestPostsResult,
    adjacentPostsResult,
    categoryPostsResult,
    adSlots,
  ] = await Promise.all([
    getLatestPostsForSidebar("en"),
    getAdjacentPublishedPosts(post.id, "en"),
    getPostsWithTagsByCategoryId(post.categoryId, 1, "en"),
    getActiveHomepageSlots("en"),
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
        name: "Home",
        item: `${getSiteUrl()}/en`,
      },
      ...(post.categoryPubliclyIndexable
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: categoryName,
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
    <main id="main-content" className="flex-1">
      <div className="container mx-auto space-y-5 px-4 py-4 sm:px-6 md:py-6">
        <AdSlotZone
          placement="article_top"
          slots={adSlots}
          layout="banner-strip"
          language="en"
          testId="article-top-ads"
        />

        <ArticleDetailLayout
          toc={
            tocItems.length > 0 ? (
              <ArticleTocSidebar items={tocItems} label="Contents" />
            ) : null
          }
          latest={
            <div className="space-y-5">
              <section className="public-panel overflow-hidden">
                <div className="portal-section-header">
                  <h2 className="portal-section-heading">Sponsored</h2>
                </div>
                <div className="p-3.5">
                  <AdSlotZone
                    placement="article_sidebar"
                    slots={adSlots}
                    layout="sidebar-stack"
                    language="en"
                    testId="article-sidebar-ads"
                  />
                </div>
              </section>
              {latestPosts.length > 0 ? (
                <LatestPostsSidebar
                  posts={latestPosts}
                  language="en"
                  variant="compact"
                />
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
                  aria-label="Breadcrumb"
                  className="flex min-w-0 flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
                >
                  <Link
                    href="/en"
                    className="inline-flex min-h-11 items-center hover:text-primary"
                  >
                    Home
                  </Link>
                  <ChevronRight className="size-3.5 shrink-0" aria-hidden />
                  <PublicTaxonomyLink
                    indexable={post.categoryPubliclyIndexable}
                    href={categoryUrl}
                    className="inline-flex min-h-11 min-w-0 max-w-full items-center break-words hover:text-primary"
                  >
                    {categoryName}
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
                    language="en"
                  />
                  {post.chineseSlug ? (
                    <Link
                      href={`/fwq/posts/${encodeURIComponent(post.chineseSlug)}`}
                      prefetch={false}
                      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-sm font-medium text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Languages className="size-4" aria-hidden="true" />
                      中文
                    </Link>
                  ) : null}
                </>
              }
              actions={
                <ArticleShareActions
                  title={post.title}
                  url={articleUrl}
                  language="en"
                />
              }
            />

            {/* 窄屏没有右栏，目录改成正文上方的折叠块。 */}
            <div className="mt-6">
              <ArticleMobileToc items={tocItems} label="Contents" />
            </div>

            <div
              className={`${ARTICLE_PROSE_CLASS_NAME} mt-8`}
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />

            <div className="mt-8 space-y-8">
              <AdSlotZone
                placement="article_in_content"
                slots={adSlots}
                layout="in-feed"
                language="en"
                testId="article-in-content-ads"
                heading="Featured Sponsors"
              />

              <Suspense fallback={null}>
                <RelatedOffersSection
                  postId={relatedPostId}
                  tagNames={post.tags.map((tag) => tag.tag.name)}
                />
              </Suspense>

              <ArticleRelatedSidebar links={relatedPostLinks} language="en" />

              <ArticleCategoryPosts
                posts={categoryPosts}
                language="en"
                categoryName={categoryName}
                categoryHref={categoryUrl}
              />

              <ArticleRelatedKnowledge
                links={internalLinks.relatedKnowledge}
                language="en"
              />

              {post.tags.length > 0 ? (
                <section className="border-t border-border/70 pt-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Tags className="size-4 text-primary" aria-hidden="true" />
                    Tags
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    {post.tags.map((tag) =>
                      tag.tag.publiclyIndexable ? (
                        <Link
                          key={tag.tag.id}
                          href={`/en/fwq/tags/${encodeURIComponent(tag.tag.slug)}/page/1`}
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

              <ArticlePrevNext
                previous={previousPost}
                next={nextPost}
                language="en"
              />

              <AdSlotZone
                placement="article_bottom"
                slots={adSlots}
                layout="grid"
                language="en"
                testId="article-bottom-ads"
                heading="Sponsored Showcase"
              />
            </div>
          </article>
        </ArticleDetailLayout>
      </div>
    </main>
  );
}

export default function EnglishPostPage({ params }: PageProps) {
  return <EnglishPostContent params={params} />;
}
