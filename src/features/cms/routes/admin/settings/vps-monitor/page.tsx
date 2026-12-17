import { AdminPageShell } from "@/features/cms/components/admin-page-shell";
import { getVpsMonitorAdminData } from "@/features/cms/actions/vps-monitor";
import { VpsMonitorManager } from "@/features/cms/components/vps-monitor-manager";

export default async function VpsMonitorAdminPage() {
  const data = await getVpsMonitorAdminData();

  return (
    <AdminPageShell
      title="VPS 补货监控"
      description="管理 vps.fwqgo.com 的独立商家、监控套餐与库存检测地址。apps/vps 进程会按商家间隔自动轮询库存，检测到缺货转有货时通过 Web Push 实时通知订阅用户。"
    >
      <VpsMonitorManager data={data} />
    </AdminPageShell>
  );
}
