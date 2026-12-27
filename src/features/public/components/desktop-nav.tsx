import Link, { PublicAnchor } from "@/features/public/components/public-link";

import { cn } from "@fwqgo/core/utils";
import { ArrowUpRight } from "lucide-react";

import { ActiveNavGroup, ActiveNavLink } from "./active-nav-link";
import type { HeaderCopy } from "./header-copy";
import type { PublicNavGroup, PublicNavLink, PublicNavModel } from "./public-nav";

const navLinkClass =
  "inline-flex min-h-11 w-max items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground motion-reduce:transition-none focus-visible:bg-muted focus-visible:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const activeNavLinkClass =
  "relative font-semibold text-primary hover:text-primary after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-primary";

const summaryClass = cn(
  navLinkClass,
  "cursor-pointer select-none list-none group-open:bg-muted group-open:text-foreground [&::-webkit-details-marker]:hidden",
);

const panelClass = "absolute left-0 top-full z-50 pt-2.5";

const panelSurfaceClass =
  "overflow-y-auto overscroll-contain rounded-2xl border border-border/90 bg-popover text-popover-foreground shadow-xl shadow-black/10";

const listItemClass =
  "group/item flex min-h-11 items-start gap-2.5 rounded-xl px-3 py-2.5 no-underline outline-none transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none";

function ListItem({ link }: { link: PublicNavLink }) {
  return (
    <li className="min-w-0">
      <Link href={link.href} prefetch={false} className={listItemClass}>
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="text-sm font-semibold leading-5 text-foreground [overflow-wrap:anywhere] group-hover/item:text-primary">
            {link.label}
          </div>
          {link.description ? (
            <p className="line-clamp-1 text-xs leading-5 text-muted-foreground">
              {link.description}
            </p>
          ) : null}
        </div>
        <ArrowUpRight
          aria-hidden="true"
          className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/70 group-hover/item:text-primary"
        />
      </Link>
    </li>
  );
}

function groupPrefixes(links: PublicNavLink[]) {
  return links.flatMap((link) => link.matchPrefixes ?? []);
}

function NavGroupDropdown({ group }: { group: PublicNavGroup }) {
  const wide = group.links.length > 4;
  return (
    <ActiveNavGroup
      title={group.title}
      prefixes={groupPrefixes(group.links)}
      summaryClassName={summaryClass}
      activeClassName={activeNavLinkClass}
      panelClassName={panelClass}
    >
      <div
        className={cn(
          panelSurfaceClass,
          "max-h-[calc(100dvh-6rem)]",
          wide
            ? "w-[min(560px,calc(100vw-2rem))]"
            : "w-[min(420px,calc(100vw-2rem))]",
        )}
      >
        <div className="border-b border-border/60 bg-muted/35 px-4 py-3">
          <p className="text-xs font-semibold text-foreground">{group.title}</p>
          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
            {group.description}
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-1 p-2">
          {group.links.map((link) => (
            <ListItem key={link.href} link={link} />
          ))}
        </ul>
        {group.shortcuts && group.shortcuts.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 bg-muted/25 px-3.5 py-2.5">
            {group.shortcuts.map((shortcut) => (
              <Link
                key={shortcut.href}
                href={shortcut.href}
                prefetch={false}
                className="inline-flex min-h-11 items-center rounded-md border border-border/80 bg-card px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/45 hover:text-primary"
              >
                #{shortcut.label}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </ActiveNavGroup>
  );
}

export function DesktopNav({
  copy,
  nav,
  categoriesFailed,
}: {
  copy: HeaderCopy;
  nav: PublicNavModel;
  categoriesFailed: boolean;
}) {
  const dealsGroup = nav.groups.find((g) => g.key === "deals");
  const regionsGroup = nav.groups.find((g) => g.key === "regions");
  const featuresGroup = nav.groups.find((g) => g.key === "features");

  return (
    <nav className="hidden lg:block" aria-label={copy.navigationTitle}>
      <ul className="flex items-center gap-0.5">
        <li>
          <ActiveNavLink
            link={nav.latest}
            className={navLinkClass}
            activeClassName={activeNavLinkClass}
          />
        </li>

        {dealsGroup ? <NavGroupDropdown group={dealsGroup} /> : null}

        {nav.reviews ? (
          <li>
            <ActiveNavLink
              link={nav.reviews}
              className={navLinkClass}
              activeClassName={activeNavLinkClass}
            />
          </li>
        ) : null}

        {regionsGroup ? <NavGroupDropdown group={regionsGroup} /> : null}

        {featuresGroup ? <NavGroupDropdown group={featuresGroup} /> : null}

        <li>
          <PublicAnchor
            href={copy.stockMonitorHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 w-max items-center gap-1.5 rounded-lg border border-primary/35 bg-primary/10 px-3 py-2 text-sm font-semibold text-primary transition-colors hover:border-primary/60 hover:bg-primary/15 hover:text-primary motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="relative flex size-2 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            {copy.stockMonitorLabel}
            <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
          </PublicAnchor>
        </li>

        {categoriesFailed ? (
          <li>
            <Link
              href={nav.latest.href}
              prefetch
              className={cn(navLinkClass, "text-muted-foreground")}
            >
              {copy.errorLabel}
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
