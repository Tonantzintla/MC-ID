---
name: upgrade-deps
description: Upgrade every MC-ID dependency (root, website, docs, Gradle plugin) and GitHub Actions `uses:` version to latest, majors included, and report breaking changes, migrations, new features, and better or faster ways to do what the code already does. Use when asked to update packages, deps, actions, or the Gradle plugin.
---

MC-ID has three JS workspaces (`.` root tooling, `website` SvelteKit, `docs` Astro) plus a Gradle plugin in `plugin/`. Cover all of them.

1. Note the current versions with `pnpm -r outdated`. For the plugin, check the versions in `plugin/gradle.properties` against Maven Central by hand. Then run `pnpm -r up -L`. `pnpm-workspace.yaml` already pins what must stay, including the `@better-auth/oauth-provider` patch in `patches/`. Check whether that patch still applies after the upgrade, and drop or regenerate it only when the upstream fix has shipped.
2. Bump the Gradle wrapper with `cd plugin && ./gradlew wrapper --gradle-version <latest>`. Then bump the versions in `plugin/gradle.properties` (`targetJavaVersion` stays 25 unless the CI `java-version` changes too). `velocityVersion` is a SNAPSHOT: say so in the report and do not move it to a release unless the user asks.
3. Bump every `uses:` in `.github/workflows/` to its latest major. Current actions: `actions/checkout`, `actions/setup-java`, `gradle/actions/setup-gradle`, `docker/*`, `pnpm/setup`, `changesets/action`. Check each action's releases with `gh release list -R <owner>/<repo>` and read the notes for changed inputs and runtime requirements. Keep `java-version: 25` in `build-plugin.yml` and `release.yml` in step with `targetJavaVersion`.
4. For every major bump, and minors of core packages (svelte, @sveltejs/kit, better-auth and its `@better-auth/*` plugins, drizzle-orm, drizzle-kit, postgres, tailwindcss, vite, typescript, zod, @orpc/*, shadcn-svelte, astro, Velocity API, Shadow, Gradle), read the official changelog or migration guide before touching code. Use the Svelte MCP (`mcp__plugin_svelte_svelte__*`), the Better Auth MCP (`mcp__better-auth__*`) and Context7 where they apply. Check peer compatibility, such as drizzle-orm and better-auth against the `postgres` driver, and the Velocity API against the Paper/Velocity runtime the plugin ships to.
5. Apply the required migrations:
   - If shadcn-svelte moved, run `pnpm --filter mc-id-website update:shadcn`.
   - If better-auth or its plugins moved, run `pnpm --filter mc-id-website auth:generate` and check the diff in `website/src/lib/shared/db/schema/auth-schema.ts`.
   - If drizzle moved, run `pnpm --filter mc-id-website db:generate` and read the new SQL in `website/drizzle/`. Never hand-edit a generated migration. Stop and ask before any `db:push` against a real database.
   - If Astro or the docs toolchain moved, check `docs/astro.config.*` and the Starlight config.
6. While reading the changelogs, look for anything that does better what the code already does by hand. That covers new APIs, built-ins that replace custom code or dependencies, performance and bundle-size wins, deprecated patterns still in use, and config options that cut build or CI time. Find where each applies with a search across `website/src`, `docs/src`, and `plugin/src`.
7. Verify, in this order:
   - `pnpm --filter mc-id-website lint` (oxfmt, eslint, svelte-check). Run `pnpm --filter mc-id-website check` if you need only the types.
   - `pnpm --filter mc-id-website build`.
   - `pnpm --filter mc-id-docs lint` and `pnpm --filter mc-id-docs build`.
   - `cd plugin && ./gradlew build`. The plugin has no test sources, so the build is its check. Say that in the report.
   - There is no `test` script in any workspace. Say so in the report instead of skipping silently.
   - For auth or OAuth changes, start `pnpm --filter mc-id-website dev` and exercise sign-in and the OAuth flow. Say what you could not check. Fix what broke and do not delete tests or checks to get green.
8. Report:
   - a table of package or action, old version, new version, and the breaking changes with what you did about them. Group the Gradle and GitHub Actions rows separately;
   - new features worth adopting;
   - better, faster or simpler ways to do existing things, each with the file it applies to and the expected gain.

   Name the docs you read.
9. Add a changeset with `pnpm changeset` (config in `.changeset/config.json`, base branch `main`) if the upgrade changes runtime behavior of the website or the plugin. A pure dev-tooling or CI bump does not need one. Don't commit: ask whether it goes on `dev` or a new branch.
