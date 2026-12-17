import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";
import { isDatabaseFreeBuild } from "../packages/core/build-verification.ts";

const databaseUrl = process.env.DATABASE_URL ?? process.env.READ_DATABASE_URL;

export const env = createEnv({
  /**
   * Specify your server-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars.
   */
  server: {
    DATABASE_URL: z.string().url(),
    CMS_DATABASE_URL: z.string().url().optional(),
    READ_DATABASE_URL: z.string().url().optional(),
    ANALYTICS_DATABASE_URL: z.string().url().optional(),
    CMS_USERNAME: z.string().min(1).optional(),
    READ_USERNAME: z.string().min(1).optional(),
    CMS_PASSWORD: z.string().min(1).optional(),
    READ_PASSWORD: z.string().min(1).optional(),
    WEB_REVALIDATION_SECRET: z.string().min(16).optional(),
    WEB_REVALIDATION_URL: z.string().url().optional(),
    SECRET_ENCRYPTION_KEYS: z.string().min(1).optional(),
    SECRET_ENCRYPTION_KEY: z.string().min(1).optional(),
    SECRET_ENCRYPTION_ACTIVE_KEY_ID: z.string().min(1).optional(),
    ENABLE_CMS_BACKGROUND_WORKERS: z.enum(["true", "false"]).optional(),
    ENABLE_VPS_MONITOR_WORKER: z.enum(["true", "false"]).optional(),
    VPS_VAPID_PUBLIC_KEY: z.string().min(1).optional(),
    VPS_VAPID_PRIVATE_KEY: z.string().min(1).optional(),
    VPS_VAPID_SUBJECT: z.string().min(1).optional(),
    TRUST_PROXY_HEADERS: z.enum(["true", "false"]).optional(),
    ENABLE_BROWSER_SCRAPING: z.enum(["true", "false"]).optional(),
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
  },

  /**
   * Specify your client-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars. To expose them to the client, prefix them with
   * `NEXT_PUBLIC_`.
   */
  client: {
    // NEXT_PUBLIC_CLIENTVAR: z.string(),
  },

  /**
   * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
   * middlewares) or client-side so we need to destruct manually.
   */
  runtimeEnv: {
    DATABASE_URL: databaseUrl,
    CMS_DATABASE_URL: process.env.CMS_DATABASE_URL,
    READ_DATABASE_URL: process.env.READ_DATABASE_URL,
    ANALYTICS_DATABASE_URL: process.env.ANALYTICS_DATABASE_URL,
    CMS_USERNAME: process.env.CMS_USERNAME,
    READ_USERNAME: process.env.READ_USERNAME,
    CMS_PASSWORD: process.env.CMS_PASSWORD,
    READ_PASSWORD: process.env.READ_PASSWORD,
    WEB_REVALIDATION_SECRET: process.env.WEB_REVALIDATION_SECRET,
    WEB_REVALIDATION_URL: process.env.WEB_REVALIDATION_URL,
    SECRET_ENCRYPTION_KEYS: process.env.SECRET_ENCRYPTION_KEYS,
    SECRET_ENCRYPTION_KEY: process.env.SECRET_ENCRYPTION_KEY,
    SECRET_ENCRYPTION_ACTIVE_KEY_ID:
      process.env.SECRET_ENCRYPTION_ACTIVE_KEY_ID,
    ENABLE_CMS_BACKGROUND_WORKERS: process.env.ENABLE_CMS_BACKGROUND_WORKERS,
    ENABLE_VPS_MONITOR_WORKER: process.env.ENABLE_VPS_MONITOR_WORKER,
    VPS_VAPID_PUBLIC_KEY: process.env.VPS_VAPID_PUBLIC_KEY,
    VPS_VAPID_PRIVATE_KEY: process.env.VPS_VAPID_PRIVATE_KEY,
    VPS_VAPID_SUBJECT: process.env.VPS_VAPID_SUBJECT,
    TRUST_PROXY_HEADERS: process.env.TRUST_PROXY_HEADERS,
    ENABLE_BROWSER_SCRAPING: process.env.ENABLE_BROWSER_SCRAPING,
    NODE_ENV: process.env.NODE_ENV,
    // NEXT_PUBLIC_CLIENTVAR: process.env.NEXT_PUBLIC_CLIENTVAR,
  },
  // Only an explicit database-free verification build may skip validation.
  // Runtime starts and values such as "0" or "false" must still validate.
  skipValidation: isDatabaseFreeBuild(),
  /**
   * Makes it so that empty strings are treated as undefined. `SOME_VAR: z.string()` and
   * `SOME_VAR=''` will throw an error.
   */
  emptyStringAsUndefined: true,
});
