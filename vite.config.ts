import vinext from "vinext";
import { defineConfig } from "vite";
import { existsSync, readFileSync } from "node:fs";
import { readExecutionProfile } from "./scripts/execution-profile.mjs";
import { configureToolEnvironment } from "./scripts/tool-environment.mjs";
import { sites } from "./scripts/vite/sites-vite-plugin";
import { connectorPreview } from "./scripts/vite/connector-preview-plugin.mjs";

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  "00000000-0000-4000-8000-000000000000";

// Deux hébergements possibles : celui de ChatGPT, décrit par .openai/hosting.json (absent de GitHub),
// ou Cloudflare branché sur GitHub, décrit par wrangler.jsonc.
const hostingFile = new URL("./.openai/hosting.json", import.meta.url);
const chatgptHosting = existsSync(hostingFile);
const { d1, r2 } = (chatgptHosting ? JSON.parse(readFileSync(hostingFile, "utf8")) : {}) as {
  d1?: string | null;
  r2?: string | null;
};

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";
const managedLinux = readExecutionProfile() === "managed-linux";

const chatgptBindingConfig = {
  name: "site-creator-vinext-starter",
  main: "./worker/index.ts",
  compatibility_flags: ["nodejs_compat"],
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: "site-creator-d1",
          database_id: SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: "site-creator-r2",
        },
      ]
    : [],
};

export default defineConfig(async ({ command }) => {
  configureToolEnvironment(process.cwd());

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    // Numéro de version : voir lib/build.ts.
    define: { __BUILD__: JSON.stringify(command === "build" ? Date.now().toString(36) : "") },
    server: {
      ...(managedLinux
        ? { host: "0.0.0.0", allowedHosts: ["terminal.local"] }
        : {}),
      ...(isCodexSeatbeltSandbox
        ? { watch: { useFsEvents: false, usePolling: true } }
        : {}),
    },
    plugins: [
      vinext(),
      ...(chatgptHosting ? [sites({ mockAuth: !managedLinux })] : []),
      connectorPreview(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        inspectorPort: false,
        // Remplace les réglages de wrangler.jsonc au lieu de les cumuler, pour ne pas lier deux bases.
        config: (config) => {
          if (chatgptHosting) Object.assign(config, chatgptBindingConfig);
          if (command === "serve") {
            config.services = [
              {
                binding: "CONNECTORS",
                service: "sites-connector-preview",
                entrypoint: "ConnectorPreview",
              },
            ];
          }
        },
        ...(command === "serve"
          ? {
              auxiliaryWorkers: [
                {
                  config: {
                    name: "sites-connector-preview",
                    main: "./scripts/connector-preview/worker.mjs",
                    compatibility_date: "2026-05-15",
                  },
                },
              ],
            }
          : {}),
      }),
    ],
  };
});
