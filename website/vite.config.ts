import { fileURLToPath } from "node:url";
import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";
import { svelteDevtools } from "@sveltejs/vite-devtools-svelte";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { searchForWorkspaceRoot } from "vite";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig(({ command }) => ({
  server: {
    fs: {
      allow: [searchForWorkspaceRoot(process.cwd()), `${root}/..`]
    }
  },
  plugins: [
    svelteDevtools(),
    tailwindcss(),
    sveltekit({
      preprocess: vitePreprocess(),

      compilerOptions: {
        experimental: {
          async: true
        },
        runes: true
      },

      adapter: adapter({
        precompress: true
      }),

      csrf: {
        trustedOrigins: ["*"]
      },
      csp: {
        mode: "auto",
        directives: {
          "script-src": ["self"],
          // Svelte's server-rendered `onload="this.__e=event"`, which catches images that load before hydration.
          "script-src-attr": ["unsafe-hashes", "sha256-7dQwUgLau1NFCCGjfn9FsYptB6ZtWxJin6VohGIu20I="],
          "style-src": ["self", "unsafe-inline"],
          "img-src": ["self", "data:", "https:"],
          "connect-src": ["self", "https://mc-id.com"],
          "font-src": ["self"],
          "worker-src": ["self"]
        }
      },

      version: {
        pollInterval: 1000 * 60 // 1 minute
      },

      experimental: {
        remoteFunctions: true,
        sendWarningsToBrowser: command === "serve"
      }
    })
  ],
  resolve: {
    alias: {
      // Mirrors the `#lib` import map in package.json, but lets Vite resolve imports without file extensions.
      "#lib": `${root}/src/lib`,
      "#db": `${root}/src/lib/server/db`,
      "#routes": `${root}/src/routes`,
      $api: `${root}/src/api`,
      $ui: `${root}/src/lib/components/ui`,
      $utils: `${root}/src/lib/utils.ts`,
      "$utils.js": `${root}/src/lib/utils.ts`,
      $hooks: `${root}/src/lib/hooks`,
      $components: `${root}/src/lib/components`
    },
    external: ["better-auth"]
  },
  ssr: {
    external: ["better-auth"]
  },
  build: {
    sourcemap: true
  },
  optimizeDeps: {
    exclude: ["@node-rs/argon2"]
  },
  devtools: { apply: "serve", clientAuth: true }
}));
