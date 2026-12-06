import { readDb } from "@fwqgo/db";
import { renderSitemapLastmod } from "@fwqgo/core/sitemap-lastmod";
import { getLatestDateValue } from "@fwqgo/core/date-value";
import {
  isPublicCategoryIndexable,
  isPublicTagIndexable,
  publicTaxonomyAlternates,
} from "@fwqgo/core/public-content-policy";
import { resolveEnglishTagIdentity } from "@fwqgo/core/taxonomy";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { cacheTags } from "@fwqgo/cache/tags";
import { categories, postTags, posts, tags } from "@fwqgo/db/schema";
import { and, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { publicPostCondition } from "@/server/posts/public-post-policy";
import { TRUST_PAGE_SLUGS } from "@/features/public/lib/site-contact";

function getBaseUrl() {
  return (process.env.NEXT_PUBLIC_URL ?? "https://fwqgo.com").replace(
    /\/+$/,
    "",
  );
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function xmlResponse(xml: string) {
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

const SITEMAP_CACHE_REVALIDATE_SECONDS = 60 * 60;

function cachedSitemapXml(
  name: string,
  tags: string[],
  build: () => string | Promise<string>,
) {
  const baseUrl = getBaseUrl();

  return unstable_cache(
    async () => build(),
    ["public-sitemap", name, baseUrl],
    {
      revalidate: SITEMAP_CACHE_REVALIDATE_SECONDS,
      tags: [cacheTags.sitemap, ...tags],
    },
  )();
}

function sitemapEntry(input: { loc: string; lastmod?: Date | null }) {
  const lastmod = renderSitemapLastmod(input.lastmod);

  return `
  <sitemap>
    <loc>${escapeXml(input.loc)}</loc>${lastmod ? `\n    ${lastmod}` : ""}
  </sitemap>`;
}

function urlEntry(input: {
  loc: string;
  lastmod?: Date | null;
  changefreq: "daily" | "weekly" | "monthly";
  priority: string;
  alternates?: Array<{ hreflang: string; href: string }>;
}) {
  const alternates =
    input.alternates
      ?.map(
        (alternate) =>
          `<xhtml:link rel="alternate" hreflang="${escapeXml(alternate.hreflang)}" href="${escapeXml(alternate.href)}" />`,
      )
      .join("\n    ") ?? "";
  const lastmod = renderSitemapLastmod(input.lastmod);

  return `
  <url>
    <loc>${escapeXml(input.loc)}</loc>
    ${alternates ? `${alternates}\n    ` : ""}${lastmod ? `${lastmod}\n    ` : ""}<changefreq>${input.changefreq}</changefreq>
    <priority>${input.priority}</priority>
  </url>`;
}

function renderUrlset(entries: string[]) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("")}
</urlset>`;
}

export async function sitemapIndexGET() {
  return xmlResponse(await cachedSitemapXml("index", [], buildSitemapIndexXml));
}

async function buildSitemapIndexXml() {
  const baseUrl = getBaseUrl();

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[
  sitemapEntry({
    loc: `${baseUrl}/sitemap-posts.xml`,
  }),
  sitemapEntry({
    loc: `${baseUrl}/sitemap-en.xml`,
  }),
  sitemapEntry({
    loc: `${baseUrl}/sitemap-core.xml`,
  }),
  sitemapEntry({
    loc: `${baseUrl}/sitemap-categories.xml`,
  }),
  sitemapEntry({
    loc: `${baseUrl}/sitemap-tags.xml`,
  }),
].join("")}
</sitemapindex>`;
}

export async function sitemapCoreGET() {
  await connection();
  return xmlResponse(
    await cachedSitemapXml("core", [cacheTags.posts], buildSitemapCoreXml),
  );
}

async function buildSitemapCoreXml() {
  const baseUrl = getBaseUrl();
  const [
    zhStats = { count: 0, latestAt: null },
    enStats = { count: 0, latestAt: null },
  ] = await Promise.all(
    (["zh", "en"] as const).map(async (language) => {
      const [row] = await readDb
        .select({
          count: sql<number>`count(*)::int`,
          latestAt: sql<Date | null>`max(coalesce(${posts.updatedAt}, ${posts.createdAt}))`,
        })
        .from(posts)
        .where(publicPostCondition(language));
      return {
        count: Number(row?.count ?? 0),
        latestAt: row?.latestAt ?? null,
      };
    }),
  );
  const homeAlternates = [
    { hreflang: "zh-CN", href: `${baseUrl}/` },
    { hreflang: "en", href: `${baseUrl}/en` },
    { hreflang: "x-default", href: `${baseUrl}/` },
  ];
  const archiveAlternates =
    zhStats.count > 0 && enStats.count > 0
      ? [
          { hreflang: "zh-CN", href: `${baseUrl}/fwq/page/1` },
          { hreflang: "en", href: `${baseUrl}/en/fwq/page/1` },
          { hreflang: "x-default", href: `${baseUrl}/fwq/page/1` },
        ]
      : undefined;

  return renderUrlset([
    urlEntry({
      loc: `${baseUrl}/`,
      lastmod: zhStats.latestAt,
      changefreq: "daily",
      priority: "1.0",
      alternates: homeAlternates,
    }),
    urlEntry({
      loc: `${baseUrl}/en`,
      lastmod: enStats.latestAt,
      changefreq: "daily",
      priority: "0.9",
      alternates: homeAlternates,
    }),
    ...(zhStats.count > 0
      ? [
          urlEntry({
            loc: `${baseUrl}/fwq/page/1`,
            lastmod: zhStats.latestAt,
            changefreq: "daily",
            priority: "0.85",
            alternates: archiveAlternates,
          }),
        ]
      : []),
    ...(enStats.count > 0
      ? [
          urlEntry({
            loc: `${baseUrl}/en/fwq/page/1`,
            lastmod: enStats.latestAt,
            changefreq: "daily",
            priority: "0.75",
            alternates: archiveAlternates,
          }),
        ]
      : []),
    // Trust pages are static and always published, so they are listed
    // unconditionally rather than behind a data check.
    ...TRUST_PAGE_SLUGS.flatMap((slug) => {
      const alternates = [
        { hreflang: "zh-CN", href: `${baseUrl}/${slug}` },
        { hreflang: "en", href: `${baseUrl}/en/${slug}` },
        { hreflang: "x-default", href: `${baseUrl}/${slug}` },
      ];
      return [
        urlEntry({
          loc: `${baseUrl}/${slug}`,
          changefreq: "monthly",
          priority: "0.5",
          alternates,
        }),
        urlEntry({
          loc: `${baseUrl}/en/${slug}`,
          changefreq: "monthly",
          priority: "0.4",
          alternates,
        }),
      ];
    }),
  ]);
}

export async function sitemapPostsGET() {
  await connection();
  return xmlResponse(
    await cachedSitemapXml("posts", [cacheTags.posts], buildSitemapPostsXml),
  );
}

async function buildSitemapPostsXml() {
  const baseUrl = getBaseUrl();
  const [rows, englishRows] = await Promise.all([
    readDb
      .select({
        id: posts.id,
        slug: posts.slug,
        updatedAt: posts.updatedAt,
        createdAt: posts.createdAt,
      })
      .from(posts)
      .where(publicPostCondition("zh"))
      .orderBy(desc(posts.createdAt), desc(posts.id)),
    readDb
      .select({
        slug: posts.slug,
        translationSourcePostId: posts.translationSourcePostId,
      })
      .from(posts)
      .where(
        and(
          isNotNull(posts.translationSourcePostId),
          publicPostCondition("en"),
        ),
      ),
  ]);
  const englishSlugBySourcePostId = new Map(
    englishRows
      .filter((post) => post.translationSourcePostId)
      .map((post) => [post.translationSourcePostId!, post.slug]),
  );

  return renderUrlset(
    rows.map((post) => {
      const englishSlug = englishSlugBySourcePostId.get(post.id) ?? null;

      return urlEntry({
        loc: `${baseUrl}/fwq/posts/${encodeURIComponent(post.slug)}`,
        lastmod: post.updatedAt ?? post.createdAt,
        changefreq: "weekly",
        priority: "0.9",
        alternates: englishSlug
          ? [
              {
                hreflang: "zh-CN",
                href: `${baseUrl}/fwq/posts/${encodeURIComponent(post.slug)}`,
              },
              {
                hreflang: "en",
                href: `${baseUrl}/en/fwq/posts/${encodeURIComponent(englishSlug)}`,
              },
              {
                hreflang: "x-default",
                href: `${baseUrl}/fwq/posts/${encodeURIComponent(post.slug)}`,
              },
            ]
          : undefined,
      });
    }),
  );
}

export async function sitemapEnglishGET() {
  await connection();
  return xmlResponse(
    await cachedSitemapXml(
      "english",
      [cacheTags.posts],
      buildSitemapEnglishXml,
    ),
  );
}

async function buildSitemapEnglishXml() {
  const baseUrl = getBaseUrl();
  const englishRows = await readDb
    .select({
      id: posts.id,
      slug: posts.slug,
      updatedAt: posts.updatedAt,
      createdAt: posts.createdAt,
      translationSourcePostId: posts.translationSourcePostId,
    })
    .from(posts)
    .where(publicPostCondition("en"))
    .orderBy(desc(posts.updatedAt), desc(posts.createdAt));
  const sourcePostIds = [
    ...new Set(
      englishRows
        .map((post) => post.translationSourcePostId)
        .filter((id): id is number => typeof id === "number"),
    ),
  ];
  const sourcePosts =
    sourcePostIds.length > 0
      ? await readDb
          .select({ id: posts.id, slug: posts.slug })
          .from(posts)
          .where(
            and(inArray(posts.id, sourcePostIds), publicPostCondition("zh")),
          )
      : [];
  const sourceSlugById = new Map(
    sourcePosts.map((post) => [post.id, post.slug]),
  );
  const entries = [
    ...englishRows.map((post) => {
      const sourceSlug = post.translationSourcePostId
        ? sourceSlugById.get(post.translationSourcePostId)
        : null;

      return urlEntry({
        loc: `${baseUrl}/en/fwq/posts/${encodeURIComponent(post.slug)}`,
        lastmod: post.updatedAt ?? post.createdAt,
        changefreq: "weekly",
        priority: "0.8",
        alternates: sourceSlug
          ? [
              {
                hreflang: "zh-CN",
                href: `${baseUrl}/fwq/posts/${encodeURIComponent(sourceSlug)}`,
              },
              {
                hreflang: "en",
                href: `${baseUrl}/en/fwq/posts/${encodeURIComponent(post.slug)}`,
              },
              {
                hreflang: "x-default",
                href: `${baseUrl}/fwq/posts/${encodeURIComponent(sourceSlug)}`,
              },
            ]
          : [
              {
                hreflang: "en",
                href: `${baseUrl}/en/fwq/posts/${encodeURIComponent(post.slug)}`,
              },
            ],
      });
    }),
  ];

  return renderUrlset(entries);
}

export async function sitemapCategoriesGET() {
  await connection();
  return xmlResponse(
    await cachedSitemapXml(
      "categories",
      [cacheTags.categories, cacheTags.posts],
      buildSitemapCategoriesXml,
    ),
  );
}

async function buildSitemapCategoriesXml() {
  const baseUrl = getBaseUrl();
  const rows = await readDb
    .select({
      slug: categories.slug,
      enSlug: categories.enSlug,
      updatedAt: categories.updatedAt,
      zhPublishedPostCount: sql<number>`count(${posts.id}) filter (where ${publicPostCondition("zh")})::int`,
      enPublishedPostCount: sql<number>`count(${posts.id}) filter (where ${publicPostCondition("en")})::int`,
      latestZhPostAt: sql<Date | null>`max(coalesce(${posts.updatedAt}, ${posts.createdAt})) filter (where ${publicPostCondition("zh")})`,
      latestEnPostAt: sql<Date | null>`max(coalesce(${posts.updatedAt}, ${posts.createdAt})) filter (where ${publicPostCondition("en")})`,
    })
    .from(categories)
    .leftJoin(posts, eq(posts.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(desc(categories.updatedAt));

  return renderUrlset(
    rows.flatMap((category) => {
      const enSlug = category.enSlug?.trim()
        ? category.enSlug.trim()
        : category.slug;
      const zhUrl = `${baseUrl}/fwq/${encodeURIComponent(category.slug)}/page/1`;
      const enUrl = enSlug
        ? `${baseUrl}/en/fwq/${encodeURIComponent(enSlug)}/page/1`
        : null;
      const zhEligible = isPublicCategoryIndexable(
        category.zhPublishedPostCount,
      );
      const enEligible =
        Boolean(enUrl) &&
        isPublicCategoryIndexable(category.enPublishedPostCount);
      const languages = publicTaxonomyAlternates({
        baseUrl,
        kind: "category",
        zhSlug: category.slug,
        enSlug: enSlug,
        zhPublishedPostCount: category.zhPublishedPostCount,
        enPublishedPostCount: category.enPublishedPostCount,
        page: 1,
      });
      const alternates = languages
        ? Object.entries(languages).map(([hreflang, href]) => ({
            hreflang,
            href,
          }))
        : undefined;

      return [
        ...(zhEligible
          ? [
              urlEntry({
                loc: zhUrl,
                lastmod: getLatestDateValue([
                  category.updatedAt,
                  category.latestZhPostAt,
                ]),
                changefreq: "weekly",
                priority: "0.7",
                alternates,
              }),
            ]
          : []),
        ...(enEligible && enUrl
          ? [
              urlEntry({
                loc: enUrl,
                lastmod: getLatestDateValue([
                  category.updatedAt,
                  category.latestEnPostAt,
                ]),
                changefreq: "weekly",
                priority: "0.65",
                alternates,
              }),
            ]
          : []),
      ];
    }),
  );
}

export async function sitemapTagsGET() {
  await connection();
  return xmlResponse(
    await cachedSitemapXml(
      "tags",
      [cacheTags.tags, cacheTags.posts],
      buildSitemapTagsXml,
    ),
  );
}

async function buildSitemapTagsXml() {
  const baseUrl = getBaseUrl();
  const rows = await readDb
    .select({
      name: tags.name,
      slug: tags.slug,
      enName: tags.enName,
      enSlug: tags.enSlug,
      updatedAt: tags.updatedAt,
      zhPublishedPostCount: sql<number>`count(${posts.id}) filter (where ${publicPostCondition("zh")})::int`,
      enPublishedPostCount: sql<number>`count(${posts.id}) filter (where ${publicPostCondition("en")})::int`,
      latestZhPostAt: sql<Date | null>`max(coalesce(${posts.updatedAt}, ${posts.createdAt})) filter (where ${publicPostCondition("zh")})`,
      latestEnPostAt: sql<Date | null>`max(coalesce(${posts.updatedAt}, ${posts.createdAt})) filter (where ${publicPostCondition("en")})`,
    })
    .from(tags)
    .leftJoin(postTags, eq(postTags.tagId, tags.id))
    .leftJoin(posts, eq(posts.id, postTags.postId))
    .where(eq(tags.indexable, true))
    .groupBy(tags.id)
    .orderBy(desc(tags.updatedAt));

  return renderUrlset(
    rows.flatMap((tag) => {
      const englishIdentity = resolveEnglishTagIdentity(tag);
      const zhUrl = `${baseUrl}/fwq/tags/${encodeURIComponent(tag.slug)}/page/1`;
      const enUrl = englishIdentity
        ? `${baseUrl}/en/fwq/tags/${encodeURIComponent(englishIdentity.slug)}/page/1`
        : null;
      const zhEligible = isPublicTagIndexable({
        indexable: true,
        publishedPostCount: tag.zhPublishedPostCount,
      });
      const enEligible =
        Boolean(enUrl) &&
        isPublicTagIndexable({
          indexable: true,
          publishedPostCount: tag.enPublishedPostCount,
        });
      const languages = publicTaxonomyAlternates({
        baseUrl,
        kind: "tag",
        zhSlug: tag.slug,
        enSlug: englishIdentity?.slug,
        zhPublishedPostCount: tag.zhPublishedPostCount,
        enPublishedPostCount: tag.enPublishedPostCount,
        explicitlyIndexable: true,
        page: 1,
      });
      const alternates = languages
        ? Object.entries(languages).map(([hreflang, href]) => ({
            hreflang,
            href,
          }))
        : undefined;

      return [
        ...(zhEligible
          ? [
              urlEntry({
                loc: zhUrl,
                lastmod: getLatestDateValue([
                  tag.updatedAt,
                  tag.latestZhPostAt,
                ]),
                changefreq: "weekly",
                priority: "0.6",
                alternates,
              }),
            ]
          : []),
        ...(enEligible && enUrl
          ? [
              urlEntry({
                loc: enUrl,
                lastmod: getLatestDateValue([
                  tag.updatedAt,
                  tag.latestEnPostAt,
                ]),
                changefreq: "weekly",
                priority: "0.55",
                alternates,
              }),
            ]
          : []),
      ];
    }),
  );
}
