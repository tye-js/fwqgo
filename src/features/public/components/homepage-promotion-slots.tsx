import {
  AdSlotZone,
  type ActiveAdSlot,
} from "@/features/public/components/ad-slot-zone";

export type ActiveHomepageSlot = ActiveAdSlot;

export function HomepagePrimaryPromotion({
  slot,
  language = "zh",
}: {
  slot: ActiveHomepageSlot;
  language?: "zh" | "en";
}) {
  return (
    <AdSlotZone
      placement="hero_primary"
      slots={[slot]}
      layout="banner-strip"
      language={language}
      showPlaceholder={false}
    />
  );
}

export function HomepagePromotionGrid({
  slots,
  language = "zh",
}: {
  slots: ActiveHomepageSlot[];
  language?: "zh" | "en";
}) {
  return (
    <AdSlotZone
      placement="promo_grid"
      slots={slots}
      layout="grid"
      language={language}
      showPlaceholder={false}
    />
  );
}

export function HomepageSidebarPromotions({
  slots,
  language = "zh",
}: {
  slots: ActiveHomepageSlot[];
  language?: "zh" | "en";
}) {
  return (
    <AdSlotZone
      placement="sidebar"
      slots={slots}
      layout="sidebar-stack"
      language={language}
      showPlaceholder={false}
    />
  );
}
