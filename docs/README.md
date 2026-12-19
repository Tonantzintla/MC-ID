# MC-ID Docs

Documentation site for MC-ID, built with Astro and Starlight.

## Commands

Run these from the `docs/` directory.

| Command        | Action                             |
| :------------- | :--------------------------------- |
| `pnpm install` | Install dependencies               |
| `pnpm dev`     | Start the local docs server        |
| `pnpm build`   | Build the static site into `dist/` |
| `pnpm preview` | Preview the built site locally     |
| `pnpm format`  | Format files with oxfmt            |
| `pnpm lint`    | Check formatting with oxfmt        |

`pnpm lint` checks formatting of config, TypeScript, Astro, MDX and Markdown files. `pnpm build` also checks internal links with `starlight-links-validator` and fails on broken ones.

## Adding pages

Pages live in `src/content/docs/` as `.mdx` files. The file path is the URL: `src/content/docs/guides/foo.mdx` is served at `/guides/foo/`. Add each new page to the `sidebar` in `astro.config.mjs`, or it won't appear in the navigation.

## Cloudflare Pages

Use the project-installed Astro dependencies when building on Cloudflare Pages.

- Build command: `pnpm build`
- Build output directory: `docs/dist`

Do not use `pnpm dlx astro build` on Cloudflare Pages. That installs a temporary Astro CLI outside the project, which fails to load this project's integrations.
