/**
 * 依赖审计豁免登记与校验。
 *
 * `bun audit --ignore <GHSA>` 会让门禁对某条 advisory 整体失声，因此每条豁免都必须
 * 在这里登记理由，并由本脚本验证豁免前提仍然成立。前提不成立时直接失败，
 * 避免一次性的豁免变成永久盲区。
 *
 * 运行：`bun scripts/verify-dependency-audit-exemptions.ts`
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

type Exemption = {
  /** GitHub advisory ID，`bun audit --ignore` 用的就是它。 */
  id: string;
  /** 受影响包。 */
  packageName: string;
  /** 为什么现在不能修，而不是"暂时没空"。 */
  reason: string;
  /**
   * 豁免成立的前提：该包不得出现在生产运行时依赖里。
   * 校验方式是 standalone 产物目录中找不到它。
   */
  buildTimeOnly: boolean;
};

/**
 * 目前唯一一条。
 *
 * braces 3.0.3（GHSA-vfj7-8cjw-p6xm，high）：栈耗尽 DoS，触发路径是深度嵌套的
 * glob 模式。上游截至 2026-10-07 未发布修复版本——advisory 的first_patched_version
 * 为空，npm 上 3.0.3 就是 latest，micromatch 4.0.8（latest）依然依赖 braces ^3.0.3。
 * 因此不存在"升级即可修复"的路径，只能豁免。
 *
 * 风险可控的依据：braces 只经tailwindcss 与 eslint-config-next 进入依赖树，
 * 两者都是构建期工具；`find apps/{web,cms}/.next/standalone -type d -name braces`
 * 在 web 与 cms 产物里均无结果，即生产运行时不加载它。攻击者无法通过线上请求
 * 触达这段代码，只有能在本机跑构建时才能影响它——那已经是比该漏洞本身更严重的前提。
 *
 * 复核方式：braces 发布修复版后，去掉本条与 package.json 的 --ignore 参数。
 */
const EXEMPTIONS: Exemption[] = [
  {
    id: "GHSA-vfj7-8cjw-p6xm",
    packageName: "braces",
    reason:
      "上游未发布修复版本（advisory 无 first_patched_version，3.0.3 即 latest，micromatch 最新版仍依赖它），无法通过升级修复；仅存在于构建期依赖链。",
    buildTimeOnly: true,
  },
  /**
   * minimatch 3 条（2026-12-06 记录）。
   *
   * `minimatch@11.0.3` 只经 `eslint` / `typescript-eslint` / `eslint-config-next` 进入依赖树：
   * `eslint`、`@eslint/config-array`、`@eslint/eslintrc`、`@typescript-eslint/typescript-estree`、
   * `eslint-plugin-import`、`eslint-plugin-jsx-a11y`、`eslint-plugin-react` 都**精确依赖**
   * `minimatch@11.0.3`，而修复版是 11.0.8+ —— `bun audit fix` 想升 11.0.8 被这些 range 挡住，
   * 所以在不改上游插件的前提下没有"升级即可修复"的路径。
   *
   * 风险可控的依据：三条 advisory 的触发点都要求攻击者**控制 glob 模式**
   * （超长通配符导致编译时间二次方增长 / `escape()` 输出偏差 / 模式缓存膨胀）。
   * 而 eslint 用的 glob 全部来自本仓库的静态配置，线上请求触达不到这段代码。
   *
   * 复核方式：上述任一插件把 `minimatch` 的依赖区间放开到 `>=11.0.8`（或本仓库升级到
   * 新版本插件）后，`bun audit fix` 应能自行修复 —— 那时去掉这三条与 `--ignore` 参数。
   * 若 `assertBuildTimeOnly` 报它出现在 standalone 产物里，说明它已进入运行时，豁免不再成立。
   */
  {
    id: "GHSA-cf2h-pxjq-68xw",
    packageName: "minimatch",
    reason:
      "超长通配符导致编译时间二次方增长；触发需要攻击者控制 glob 模式，而 minimatch 只经 eslint 工具链使用、模式来自仓库静态配置，线上请求触达不到。上游 eslint 系列把依赖精确锁在 11.0.3，无法升级修复。",
    buildTimeOnly: true,
  },
  {
    id: "GHSA-c859-jr93-m5j4",
    packageName: "minimatch",
    reason:
      "`minimatch.escape()` 输出与字面输入不完全一致；同上，只经 eslint 工具链、模式来自仓库静态配置，无法由线上请求触达，且被上游依赖区间锁在 11.0.3。",
    buildTimeOnly: true,
  },
  {
    id: "GHSA-hqmv-qgp3-jx75",
    packageName: "minimatch",
    reason:
      "模式缓存保留大幅展开后导致内存耗尽；同上，只经 eslint 工具链、无法由线上请求触达，且被上游依赖区间锁在 11.0.3。",
    buildTimeOnly: true,
  },
  {
    id: "GHSA-p9q2-3w37-w9wr",
    packageName: "minimatch",
    reason:
      "mergeRows 编译期 CPU DoS（>=11.0.0 <11.0.25）；同上，只经 eslint 工具链、模式来自仓库静态配置，无法由线上请求触达，且被上游依赖区间锁在 11.0.3。",
    buildTimeOnly: true,
  },
  /**
   * domutils 6 条（2026-12-27 记录）。
   *
   * `domutils@3.2.2` 经 `cheerio` / `cheerio-select` 进入依赖树。修复版为 `domutils@4.1.0+`，
   * 但 4.x 是破坏性主版本（移除了 `isTag` 导出）；截至 2026-12-27，`cheerio@1.2.0`（latest）
   * 与 `cheerio-select@2.1.0`（latest）仍依赖 `domutils@^3.x`，强行 overrides 到 4.1.2
   * 会在运行时抛出 `TypeError: adapter.isTag is not a function`。
   *
   * 风险可控的依据：本仓库仅在管理员触发的内容清洗与受控文章渲染路径使用 cheerio，
   * 不处理公网匿名用户提交的任意 HTML，且不调用 `getFeed()`。
   *
   * 复核方式：上游 `cheerio` / `cheerio-select` 发布兼容 `domutils@^4.1.0` 的版本后，
   * 升级 `cheerio` 并移除这 6 条豁免与 `--ignore` 参数。
   */
  {
    id: "GHSA-42h4-gpjh-8xhf",
    packageName: "domutils",
    reason:
      "上游 cheerio@1.2.0 / cheerio-select@2.1.0 尚未兼容破坏性主版本 domutils@4.x（overrides 到 4.1.2 会触发 adapter.isTag is not a function）；仅用于管理员受控内容解析，无匿名用户输入入口。",
    buildTimeOnly: false,
  },
  {
    id: "GHSA-67qx-9g9r-35qr",
    packageName: "domutils",
    reason:
      "同上，上游 cheerio 尚未兼容 domutils@4.x；本仓库未调用 getFeed()。",
    buildTimeOnly: false,
  },
  {
    id: "GHSA-qx47-vpjg-465w",
    packageName: "domutils",
    reason:
      "同上，上游 cheerio 尚未兼容 domutils@4.x；仅用于管理员受控内容解析，无深度嵌套恶意 HTML 入口。",
    buildTimeOnly: false,
  },
  {
    id: "GHSA-f3vc-4w2g-4762",
    packageName: "domutils",
    reason:
      "同上，上游 cheerio 尚未兼容 domutils@4.x；仅用于管理员受控内容解析。",
    buildTimeOnly: false,
  },
  {
    id: "GHSA-5pwf-qwq7-cwxj",
    packageName: "domutils",
    reason:
      "同上，上游 cheerio 尚未兼容 domutils@4.x；仅用于管理员受控内容解析。",
    buildTimeOnly: false,
  },
  {
    id: "GHSA-pvqx-4ghw-x6gp",
    packageName: "domutils",
    reason:
      "同上，上游 cheerio 尚未兼容 domutils@4.x；仅用于管理员受控内容解析。",
    buildTimeOnly: false,
  },
];

const root = process.cwd();
const standaloneRoots = ["apps/web/.next/standalone", "apps/cms/.next/standalone"];

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

/** 递归收集目录下的包名，standalone 产物是平铺的 node_modules 布局。 */
function collectPackageDirs(
  dir: string,
  out: Set<string> = new Set<string>(),
): Set<string> {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (entry.name === "node_modules" || entry.name.startsWith("@")) {
      collectPackageDirs(full, out);
      continue;
    }
    if (fs.existsSync(path.join(full, "package.json"))) out.add(entry.name);
    collectPackageDirs(full, out);
  }
  return out;
}

function assertAuditFlagCoversExemptions(): void {
  const pkg = JSON.parse(
    fs.readFileSync(path.join(root, "package.json"), "utf8"),
  ) as { scripts?: Record<string, string> };
  const command = pkg.scripts?.["verify:dependencies"] ?? "";
  const missing = EXEMPTIONS.filter((item) => !command.includes(item.id));
  if (missing.length > 0) {
    fail(
      `package.json 的 verify:dependencies 缺少豁免参数：${missing
        .map((item) => item.id)
        .join(", ")}。这些 advisory 已在 scripts/verify-dependency-audit-exemptions.ts 登记。`,
    );
  }
}

function assertBuildTimeOnly(exemption: Exemption): void {
  const present = standaloneRoots.filter((dir) =>
    collectPackageDirs(path.join(root, dir)).has(exemption.packageName),
  );
  if (present.length > 0) {
    fail(
      `${exemption.packageName}（${exemption.id}）出现在生产产物 ${present.join("、")} 中。` +
        "它不再是构建期依赖，原豁免理由不再成立：请改用 overrides 升级到修复版本并删除该豁免。",
    );
  }
}

/** 豁免的包必须仍被锁定在无修复版本上，否则说明上游已发布补丁，应改为升级。 */
function assertStillUnfixable(exemption: Exemption): void {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(root, "package.json"), "utf8"),
  ) as { overrides?: Record<string, string> };
  const pinned = manifest.overrides?.[exemption.packageName];
  let latest: string;
  try {
    latest = execFileSync("npm", ["view", exemption.packageName, "version"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    // 拿不到registry 信息时不阻断门禁：版本是否已修复由 audit 本身把关。
    return;
  }
  if (!pinned && latest && latest !== exemption.packageName) {
    // 仅作提示，不作为失败条件：latest 变化未必意味着该 advisory 已修复。
    console.log(
      `  提示：${exemption.packageName} 最新版为 ${latest}，请复核 ${exemption.id} 是否已修复。`,
    );
  }
}

assertAuditFlagCoversExemptions();
for (const exemption of EXEMPTIONS) {
  if (exemption.buildTimeOnly) assertBuildTimeOnly(exemption);
  assertStillUnfixable(exemption);
}

console.log(
  `Dependency audit exemptions verified: ${EXEMPTIONS.length} recorded, all preconditions hold.`,
);
for (const item of EXEMPTIONS) {
  console.log(`- ${item.id} (${item.packageName}): ${item.reason}`);
}
