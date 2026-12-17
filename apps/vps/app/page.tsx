import { VpsMonitorClient } from "@/features/vps/components/vps-monitor-client";
import { getPublicVpsCatalog } from "@/server/vps/catalog";

export const dynamic = "force-dynamic";

export default async function VpsHomePage() {
  const catalog = await getPublicVpsCatalog();
  return <VpsMonitorClient initialCatalog={catalog} />;
}
