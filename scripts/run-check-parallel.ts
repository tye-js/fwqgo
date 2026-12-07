import { availableParallelism } from "node:os";

type TaskResult = {
  name: string;
  exitCode: number;
  durationMs: number;
  stdout: string;
  stderr: string;
};

const skipAudit = process.argv.includes("--skip-audit");

/**
 * Longest-running tasks first so the worker pool finishes with minimal tail latency.
 */
const TASKS: string[] = [
  "lint",
  "typecheck",
  "verify:cms-ui",
  "verify:public-ui",
  "verify:security-runtime",
  "verify:article-workflow",
  "test",
  ...(skipAudit ? [] : ["verify:dependencies"]),
  "verify:cache",
  "verify:public-seo",
  "verify:public-mobile-ui",
  "verify:cms-mobile-ui",
  "verify:admin-audit",
  "verify:component-size",
  "verify:table-mobile-labels",
  "verify:ai-rewrite-prompts",
  "verify:article-seo-links",
  "verify:article-markdown",
  "verify:architecture",
  "verify:deploy",
  "verify:migrations",
  "verify:security",
  "verify:public-images",
  "verify:trust-pages",
  "verify:public-region-compliance",
  "verify:public-i18n",
  "verify:public-a11y",
  "verify:repository",
];

const concurrency = Math.max(2, Math.min(availableParallelism(), 8));
const startedAll = performance.now();
const queue = [...TASKS];
const results: TaskResult[] = [];

async function runTask(name: string) {
  const started = performance.now();
  const proc = Bun.spawn([process.execPath, "run", name], {
    stdout: "pipe",
    stderr: "pipe",
    env: process.env,
  });
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  const durationMs = Math.round(performance.now() - started);
  results.push({ name, exitCode, durationMs, stdout, stderr });
}

await Promise.all(
  Array.from({ length: Math.min(concurrency, TASKS.length) }, async () => {
    while (queue.length > 0) {
      const next = queue.shift();
      if (!next) break;
      await runTask(next);
    }
  }),
);

const wallMs = Math.round(performance.now() - startedAll);
const cpuMs = results.reduce((sum, item) => sum + item.durationMs, 0);
const failed = results.filter((item) => item.exitCode !== 0);

const slowest = [...results]
  .sort((a, b) => b.durationMs - a.durationMs)
  .slice(0, 5)
  .map((item) => `${item.name}=${(item.durationMs / 1000).toFixed(2)}s`)
  .join(", ");

if (failed.length > 0) {
  for (const item of failed) {
    console.error(`\n[FAIL] ${item.name} (${item.durationMs}ms)`);
    if (item.stdout.trim()) console.error(item.stdout.trim());
    if (item.stderr.trim()) console.error(item.stderr.trim());
  }
  console.error(
    `\nCheck failed: ${failed.length}/${results.length} failed in ${(wallMs / 1000).toFixed(2)}s (serial sum ${(cpuMs / 1000).toFixed(2)}s)`,
  );
  process.exit(1);
}

console.log(
  `All ${results.length} checks passed in ${(wallMs / 1000).toFixed(2)}s (serial sum ${(cpuMs / 1000).toFixed(2)}s, ${(cpuMs / Math.max(wallMs, 1)).toFixed(1)}x speedup, workers=${concurrency}). Slowest: ${slowest}`,
);
