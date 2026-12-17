export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.ENABLE_VPS_MONITOR_WORKER === "false") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  const { startVpsMonitorWorker } = await import("@/server/vps/worker");
  startVpsMonitorWorker();
}
