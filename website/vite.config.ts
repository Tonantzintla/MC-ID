import { fileURLToPath } from "node:url";
import adapter from "@sveltejs/adapter-node";
import { enhancedImages } from "@sveltejs/enhanced-img";
import { sveltekit } from "@sveltejs/kit/vite";
import { svelteDevtools } from "@sveltejs/vite-devtools-svelte";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, searchForWorkspaceRoot } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig(({ command }) => ({
  server: {
    fs: {
      allow: [searchForWorkspaceRoot(process.cwd()), `${root}/..`]
    }
  },
  plugins: [
    svelteDevtools(),
    enhancedImages(),
    tailwindcss(),
    sveltekit({
      // Consult https://svelte.dev/docs/kit/integrations
      // for more information about preprocessors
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
          "script-src": ["self", "unsafe-inline", "wasm-unsafe-eval"],
          "style-src": ["self", "unsafe-inline"],
          "img-src": [
            "self",
            "data:",
            "https://mc-id.com",
            "https://nmsr.nickac.dev",
            "https://cdn.discordapp.com",
            "https:"
          ],
          "connect-src": ["self", "https://mc-id.com"],
          "font-src": ["self"],
          "worker-src": ["self"]
        }
      },

      version: {
        // in ms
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
      "#params": `${root}/src/params.ts`,
      $api: `${root}/src/api`,
      $src: `${root}/src`,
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
