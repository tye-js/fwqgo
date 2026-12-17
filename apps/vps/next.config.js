/**
 * Database-free verification builds may set SKIP_ENV_VALIDATION=1.
 * Production release builds and runtime starts must validate their environment.
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import nextEnv from "@next/env";
import { getSecurityHeaders } from "../../packages/core/security-headers.mjs";

const appDir = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(/* turbopackIgnore: true */ appDir, "../..");
const { loadEnvConfig } = nextEnv;

loadEnvConfig(
  projectRoot,
  process.env.NODE_ENV !== "production",
  console,
  true,
);
await import("../../src/env.js");

/** @type {import("next").NextConfig} */
const config = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: getSecurityHeaders({
          cms: false,
          production: process.env.NODE_ENV === "production",
        }),
      },
      {
        source: "/vps-sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Service-Worker-Allowed",
            value: "/",
          },
        ],
      },
    ];
  },
  output: "standalone",
  serverExternalPackages: ["re2js", "undici"],
  distDir: "../../.next-vps",
  allowedDevOrigins: ["localhost", "127.0.0.1"],
  turbopack: {},
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
};

export default config;
