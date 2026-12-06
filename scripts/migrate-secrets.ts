import { eq } from "drizzle-orm";

import {
  decryptSecret,
  encryptSecret,
  hasSecretEncryptionKey,
} from "@fwqgo/core/secret-envelope";
import { db } from "@fwqgo/db";
import { aiRewriteConfigs, imageGenerationConfigs } from "@fwqgo/db/schema";

const write = process.argv.includes("--write");

async function migrateApiKeys() {
  const [aiRows, imageRows] = await Promise.all([
    db
      .select({ id: aiRewriteConfigs.id, apiKey: aiRewriteConfigs.apiKey })
      .from(aiRewriteConfigs),
    db
      .select({ id: imageGenerationConfigs.id, apiKey: imageGenerationConfigs.apiKey })
      .from(imageGenerationConfigs),
  ]);
  let changed = 0;
  for (const [table, rows] of [
    [aiRewriteConfigs, aiRows],
    [imageGenerationConfigs, imageRows],
  ] as const) {
    for (const row of rows) {
      if (!row.apiKey) continue;
      const decrypted = decryptSecret(row.apiKey);
      if (!decrypted.needsMigration) continue;
      changed += 1;
      if (write) {
        await db
          .update(table)
          .set({ apiKey: encryptSecret(decrypted.value), updatedAt: new Date() })
          .where(eq(table.id, row.id));
      }
    }
  }
  return changed;
}

async function main() {
  if (!hasSecretEncryptionKey()) {
    throw new Error(
      "请先配置 SECRET_ENCRYPTION_KEYS（或 SECRET_ENCRYPTION_KEY）再迁移密钥",
    );
  }
  const apiKeys = await migrateApiKeys();
  console.log(`${write ? "WRITE" : "DRY RUN"}: API keys=${apiKeys}`);
  if (!write && apiKeys > 0) {
    console.log("确认结果后使用 bun run secrets:migrate --write 执行迁移");
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
