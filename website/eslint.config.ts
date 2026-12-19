import path from "node:path";
import js from "@eslint/js";
import { plugin as shadcn } from "@shadcn/lint";
import prettier from "eslint-config-prettier";
import svelte from "eslint-plugin-svelte";
import { defineConfig, includeIgnoreFile } from "eslint/config";
import globals from "globals";
import ts from "typescript-eslint";

const importPathPattern = {
  regex: "^(\\.{1,2}/|#lib/|\\$\\w+/)(?!.*\\.svelte\\.js$).*(\\.(js|ts)|/index)$",
  message: "Drop the .js/.ts extension and trailing /index. Svelte modules keep .svelte.js."
};

const gitignorePath = path.resolve(import.meta.dirname, ".gitignore");

export default defineConfig(
  includeIgnoreFile(gitignorePath),
  js.configs.recommended,
  ts.configs.recommended,
  svelte.configs.recommended,
  prettier,
  svelte.configs.prettier,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node
      }
    },
    rules: {
      // typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
      // see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
      "no-undef": "off"
    }
  },
  {
    files: ["**/*.svelte", "**/*.svelte.ts", "**/*.svelte.js"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        extraFileExtensions: [".svelte"], // Add support for additional file extensions, such as .svelte
        parser: ts.parser
      }
    }
  },
  {
    files: ["src/**/*.svelte", "src/**/*.ts"],
    // Email clients need hex colors, pixel values and inline styles.
    ignores: ["src/lib/emails/**"],
    plugins: {
      shadcn
    },
    rules: {
      "shadcn/no-raw-colors": "error",
      "shadcn/no-unknown-classes": "error",
      "shadcn/no-arbitrary-values": "error",
      "shadcn/no-inline-styles": "error",
      "shadcn/require-static-classes": "error",
      "shadcn/no-restyle": [
        "error",
        {
          allow: ["layout"],
          // A contract replaces the top-level `allow`, and only the last matching contract applies.
          contracts: [
            // Minecraft heads and app logos are square, so avatars may change their shape.
            { pattern: "^(Avatar|AvatarImage|ItemMedia|OauthAppAvatar)$", allow: ["layout", "shape"] },
            { pattern: "^AvatarFallback$", allow: ["layout", "shape", "bg-muted", "bg-black"] },
            // How a container spaces its own children is layout too.
            {
              pattern: "^(Card(Content|Header|Footer|Title)|Item(Content|Description)|AccordionContent|SidebarFooter)$",
              allow: ["layout", "gap-*", "gap-x-*", "gap-y-*", "space-x-*", "space-y-*"]
            },
            // The calendar and filter popovers bring their own padding.
            { pattern: "^PopoverContent$", allow: ["layout", "gap-*", "space-y-*", "p-0"] },
            // Auth and settings cards sit on the page background; danger zones are tinted red; compact list cards drop the top padding.
            {
              pattern: "^Card$",
              allow: [
                "layout",
                "bg-background",
                "bg-destructive",
                "border-destructive",
                "p-0",
                "pb-2",
                "gap-*",
                "space-y-*",
                "truncate"
              ]
            },
            { pattern: "^Separator$", allow: ["layout", "bg-destructive"] },
            // Inline text links ("Forgot password?") and dimmed or dashed secondary actions.
            {
              pattern: "^Button$",
              allow: [
                "layout",
                "p-0",
                "p-1",
                "px-0",
                "underline",
                "underline-offset-*",
                "opacity-*",
                "transition-opacity",
                "duration-*",
                "text-muted-foreground",
                "border-dashed",
                "bg-accent"
              ]
            },
            { pattern: "^CopyButton$", allow: ["layout", "px-0", "text-muted-foreground", "bg-transparent"] },
            { pattern: "^Badge$", allow: ["layout", "rounded-sm", "px-1"] },
            // Dimmed, tighter rows for disabled or secondary list items.
            { pattern: "^Item$", allow: ["layout", "opacity-*", "py-*", "px-0"] },
            { pattern: "^Alert$", allow: ["layout", "border-destructive"] },
            { pattern: "^InputOtpSlot$", allow: ["layout", "text-2xl", "text-4xl"] },
            // Room for the calendar button drawn over the date input.
            { pattern: "^Input$", allow: ["layout", "bg-background", "pe-10"] },
            { pattern: "^DropdownMenuContent$", allow: ["layout", "rounded-lg"] },
            // The menu content overrides the destructive variant's red text, so destructive items set it themselves.
            { pattern: "^DropdownMenuItem$", allow: ["layout", "text-destructive"] },
            // Sidebar items keep their highlight while their menu is open.
            {
              pattern: "^SidebarMenuButton$",
              allow: ["layout", "bg-sidebar-accent", "text-sidebar-accent-foreground", "bg-transparent"]
            },
            { pattern: "^SidebarGroupLabel$", allow: ["layout", "bg-sidebar-accent"] },
            // The login tabs are borderless pills on the page background.
            { pattern: "^TabsList$", allow: ["layout", "bg-background", "gap-*"] },
            { pattern: "^TabsTrigger$", allow: ["layout", "border-none", "bg-transparent"] }
          ]
        }
      ]
    }
  },
  {
    rules: {
      "svelte/no-at-html-tags": "off",
      "svelte/no-useless-mustaches": "off",
      "no-nested-ternary": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          args: "all",
          argsIgnorePattern: "^_",
          caughtErrors: "all",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          ignoreRestSiblings: true
        }
      ],
      "no-console": [
        "error",
        {
          allow: [
            "info",
            "warn",
            "dir",
            "timeLog",
            "assert",
            "clear",
            "count",
            "countReset",
            "group",
            "groupEnd",
            "table",
            "dirxml",
            "error",
            "groupCollapsed",
            "Console",
            "profile",
            "profileEnd",
            "timeStamp",
            "context",
            "time",
            "timeEnd"
          ]
        }
      ]
    }
  },
  {
    files: ["src/**/*.ts", "src/**/*.svelte"],
    ignores: ["src/lib/components/ui/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [importPathPattern] }]
    }
  },
  {
    ignores: [
      "**/.DS_Store",
      "**/node_modules/",
      "**/build/",
      "**/.svelte-kit/",
      "**/package/",
      "**/.env",
      "**/.env.*",
      "**/pnpm-lock.yaml",
      "**/package-lock.json",
      "**/yarn.lock",
      "**/static/",
      "**/lib/components/{ui,blocks}/**"
    ]
  }
);
