"use client";

import { LookingGlassPanel } from "@/features/public/components/campaigns/looking-glass-panel";

export function NodemachLookingGlass() {
  return (
    <LookingGlassPanel
      endpoint="https://go.fwqgo.com/api/lg/nodemach/trace"
      headingId="nodemach-lg-heading"
      inputId="nodemach-target-ip"
      heading="实测 NodeMach 美西 CN2 GIA → 你的本地 IP"
      description="由已购圣何塞节点每次实时执行 NextTrace 回程追踪至你的具体目标 IP（无缓存），第 1 跳宿主机出口自动脱敏。"
      onlineBadge="圣何塞实机在线"
      affUrl="https://www.nodemach.com/welcome?vcd=b991368f"
      affBannerText="回程路由与延迟满意？可直接通过服务器go 专属通道前往 NodeMach 选购。"
      affButtonLabel="前往 NodeMach 官网"
    />
  );
}
