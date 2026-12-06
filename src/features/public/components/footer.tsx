import Link, { PublicAnchor } from "@/features/public/components/public-link";
import { Suspense } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  BookOpen,
  Globe2,
  Mail,
  Rss,
  Server,
  ShieldCheck,
  Tags,
} from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";
import { LanguageSwitchLink } from "@/features/public/components/language-switch-link";
import {
  SITE_CONTACT,
  trustPagePath,
  type TrustPageSlug,
} from "@/features/public/lib/site-contact";
import {
  buildArticleNavigation,
  type ArticleNavigationSource,
} from "@/features/public/lib/article-navigation";

type PublicLanguage = "zh" | "en";

type FooterLink = {
  title: string;
  href: string;
  description?: string;
};

type FooterGroup = {
  id: string;
  title: string;
  icon: LucideIcon;
  links: FooterLink[];
};

const TRUST_LINK_LABELS: Record<
  TrustPageSlug,
  { zh: string; en: string }
> = {
  about: { zh: "关于我们", en: "About" },
  contact: { zh: "联系我们", en: "Contact" },
  privacy: { zh: "隐私政策", en: "Privacy Policy" },
  terms: { zh: "服务条款", en: "Terms of Service" },
  "affiliate-disclosure": {
    zh: "推广与佣金披露",
    en: "Affiliate Disclosure",
  },
};

const TRUST_LINK_ORDER: TrustPageSlug[] = [
  "about",
  "contact",
  "privacy",
  "terms",
  "affiliate-disclosure",
];

function buildTrustLinks(language: PublicLanguage): FooterLink[] {
  return TRUST_LINK_ORDER.map((slug) => ({
    title: TRUST_LINK_LABELS[slug][language],
    href: trustPagePath(slug, language),
  }));
}

const footerCopy = {
  zh: {
    description:
      "服务器go 专注分享全球 VPS、云服务器与独立服务器的实测测评、线路体验与促销优惠资讯。",
    navigationLabel: "页脚导航",
    topicTitle: "热门栏目",
    categoryTitle: "资讯分类",
    utilityTitle: "常用入口",
    contactTitle: "联系与说明",
    trustTitle: "信任与政策",
    languageLabel: "English",
    contactEmail: SITE_CONTACT.email,
    copyright: "服务器go 保留所有权利。",
    highlights: [
      { title: "最新文章", href: "/fwq/page/1" },
      { title: "优惠码", href: "/search?q=优惠码" },
      { title: "商务合作", href: "/contact" },
    ],
    topics: [
      {
        title: "全部最新资讯",
        href: "/fwq/page/1",
        description: "按发布时间浏览全站测评与促销文章",
      },
      {
        title: "站内搜索",
        href: "/search",
        description: "按商家、机房、线路与优惠码检索文章",
      },
      {
        title: "广告与商务合作",
        href: "/contact",
        description: "首页横幅、侧栏及文章页推广合作",
      },
    ],
    utilities: [
      {
        title: "RSS 订阅",
        href: "/feed.xml",
        description: "通过 RSS 阅读器订阅最新 VPS 资讯",
      },
      {
        title: "站内搜索",
        href: "/search",
        description: "搜索商家、地区和优惠码",
      },
      {
        title: "关于我们",
        href: "/about",
        description: "了解服务器go 的内容定位与编辑原则",
      },
    ],
  },
  en: {
    description:
      "fwqgo shares independent VPS, cloud server, and dedicated server benchmarks, route reviews, and deal news.",
    navigationLabel: "Footer navigation",
    topicTitle: "Featured Sections",
    categoryTitle: "Article Categories",
    utilityTitle: "Useful Links",
    contactTitle: "Contact",
    trustTitle: "Trust & Policies",
    languageLabel: "中文",
    contactEmail: SITE_CONTACT.email,
    copyright: "fwqgo. All rights reserved.",
    highlights: [
      { title: "Latest Articles", href: "/en/fwq/page/1" },
      { title: "Coupons", href: "/search?lang=en&q=coupon" },
      { title: "Advertise", href: "/en/contact" },
    ],
    topics: [
      {
        title: "All Latest Articles",
        href: "/en/fwq/page/1",
        description: "Browse recent VPS reviews and hosting deal posts",
      },
      {
        title: "Site Search",
        href: "/search?lang=en",
        description: "Search providers, locations, routes, and coupons",
      },
      {
        title: "Sponsorship & Contact",
        href: "/en/contact",
        description: "Inquire about homepage and article ad placements",
      },
    ],
    utilities: [
      {
        title: "RSS Feed",
        href: "/feed.xml",
        description: "Follow new VPS reviews and deals via RSS",
      },
      {
        title: "Search",
        href: "/search?lang=en",
        description: "Find providers, regions, and coupons",
      },
      {
        title: "About fwqgo",
        href: "/en/about",
        description: "Learn about our editorial focus and coverage",
      },
    ],
  },
} satisfies Record<
  PublicLanguage,
  {
    description: string;
    navigationLabel: string;
    topicTitle: string;
    categoryTitle: string;
    utilityTitle: string;
    contactTitle: string;
    trustTitle: string;
    languageLabel: string;
    contactEmail: string;
    copyright: string;
    highlights: FooterLink[];
    topics: FooterLink[];
    utilities: FooterLink[];
  }
>;

function categoryHref(slug: string, language: PublicLanguage) {
  return `${language === "en" ? "/en" : ""}/fwq/${encodeURIComponent(slug)}/page/1`;
}

function FooterTextLink({ link }: { link: FooterLink }) {
  return (
    <Link
      href={link.href}
      prefetch={false}
      className="group flex min-h-11 items-start justify-between gap-3 rounded-md px-2 py-2 text-sm transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span className="min-w-0">
        <span className="block font-medium text-foreground/90 underline-offset-4 group-hover:text-primary group-hover:underline">
          {link.title}
        </span>
        {link.description ? (
          <span className="mt-1 block break-words text-xs leading-5 text-muted-foreground">
            {link.description}
          </span>
        ) : null}
      </span>
      <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
    </Link>
  );
}

function ContactEmailLink({ email }: { email: string }) {
  const atIndex = email.indexOf("@");
  const localPart = atIndex >= 0 ? email.slice(0, atIndex) : email;
  const domain = atIndex >= 0 ? email.slice(atIndex + 1) : "";
  const href =
    atIndex >= 0
      ? `mailto:${encodeURIComponent(localPart)}%40${encodeURIComponent(domain)}`
      : `mailto:${encodeURIComponent(email)}`;

  return (
    <PublicAnchor
      href={href}
      className="inline-flex min-h-11 w-fit items-center gap-2 rounded-md px-2 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <Mail className="size-4 text-primary" />
      <span className="break-all">
        {localPart}
        {atIndex >= 0 ? "@" : null}
        {domain}
      </span>
    </PublicAnchor>
  );
}

function FooterGroupView({ group }: { group: FooterGroup }) {
  const Icon = group.icon;
  const titleId = `footer-${group.id}`;

  return (
    <section aria-labelledby={titleId} className="min-w-0">
      <h2
        id={titleId}
        className="flex items-center gap-2 px-2 text-sm font-semibold text-foreground"
      >
        <Icon className="size-4 text-primary" />
        {group.title}
      </h2>
      <div className="mt-3 grid gap-1">
        {group.links.map((link) => (
          <FooterTextLink key={link.href} link={link} />
        ))}
      </div>
    </section>
  );
}

function FooterView({
  language = "zh",
  categories,
}: {
  language?: PublicLanguage;
  categories?: ArticleNavigationSource[];
}) {
  const copy = footerCopy[language];
  const quickCategories = buildArticleNavigation(
    categories ?? [],
    language,
  ).slice(0, 6);

  const groups: FooterGroup[] = [
    {
      id: "topics",
      title: copy.topicTitle,
      icon: Server,
      links: copy.topics,
    },
    ...(quickCategories.length > 0
      ? [
          {
            id: "categories",
            title: copy.categoryTitle,
            icon: Tags,
            links: quickCategories.map((category) => ({
              title: category.name,
              href: categoryHref(category.slug, language),
            })),
          } satisfies FooterGroup,
        ]
      : []),
    {
      id: "utilities",
      title: copy.utilityTitle,
      icon: BookOpen,
      links: copy.utilities,
    },
    {
      id: "trust",
      title: copy.trustTitle,
      icon: ShieldCheck,
      links: buildTrustLinks(language),
    },
  ];

  return (
    <footer className="border-t border-border/70 bg-card text-foreground">
      <div className="public-container pb-[max(2rem,calc(env(safe-area-inset-bottom)+2rem))] pt-10">
        <div className="mb-9 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-7">
          <div>
            <p className="public-kicker mb-2">FWQGO / CLOUD INFRASTRUCTURE</p>
            <p className="font-editorial text-xl font-semibold sm:text-2xl">
              {language === "en"
                ? "Understand more. Choose with confidence."
                : "看懂技术，选对服务器。"}
            </p>
          </div>
          <Link
            href={language === "en" ? "/en/fwq/page/1" : "/fwq/page/1"}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary/5 px-5 text-sm font-semibold text-primary hover:bg-primary/10"
          >
            {language === "en" ? "Read latest articles" : "浏览最新资讯"}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-8 lg:grid-cols-[minmax(260px,0.85fr)_minmax(0,2fr)]">
          <section className="min-w-0 space-y-5">
            <div>
              <BrandLogo
                compact
                className="items-start"
                textClassName="pt-0.5"
              />
              <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground">
                {copy.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
              {copy.highlights.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={false}
                  className="flex min-h-11 items-center justify-center rounded-md border border-border/70 bg-background px-2 text-center text-xs font-medium text-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {link.title}
                </Link>
              ))}
            </div>

            <div className="grid gap-2 text-sm text-muted-foreground">
              <ContactEmailLink email={copy.contactEmail} />
              <Suspense
                fallback={
                  <Link
                    href={language === "en" ? "/" : "/en"}
                    prefetch={false}
                    className="inline-flex min-h-11 w-fit items-center gap-2 rounded-md px-2 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Globe2 className="size-4 text-primary" />
                    {copy.languageLabel}
                  </Link>
                }
              >
                <LanguageSwitchLink
                  currentLanguage={language}
                  prefetch={false}
                  className="inline-flex min-h-11 w-fit items-center gap-2 rounded-md px-2 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Globe2 className="size-4 text-primary" />
                  {copy.languageLabel}
                </LanguageSwitchLink>
              </Suspense>
            </div>
          </section>

          <nav
            aria-label={copy.navigationLabel}
            className="grid gap-7 sm:grid-cols-2 xl:grid-cols-3"
          >
            {groups.map((group) => (
              <FooterGroupView key={group.title} group={group} />
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/70 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2020-2026 {copy.copyright}</p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" />
              {language === "en"
                ? "Deal data needs final checkout verification"
                : "套餐价格以商家结算页为准"}
            </span>
            <PublicAnchor
              href="/feed.xml"
              className="inline-flex min-h-11 items-center gap-1.5 font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Rss className="size-3.5" aria-hidden="true" />
              {language === "en" ? "RSS feed" : "RSS 订阅"}
            </PublicAnchor>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function FooterComponent({
  language = "zh",
}: {
  language?: PublicLanguage;
}) {
  // Footer links are intentionally curated and static. They are below the
  // fold, so a taxonomy query must not delay the article document or create a
  // second streamed footer tree.
  return <FooterView language={language} />;
}
