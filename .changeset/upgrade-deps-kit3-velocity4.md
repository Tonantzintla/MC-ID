---
"mcid": minor
---

Upgrade dependencies across the website, docs and plugin. The website moves to Node 26 and SvelteKit 3 (env vars declared in `src/env.ts`, `#lib` subpath imports), TanStack Table 9, postgres 4 and better-auth 1.7.30. Local `http://localhost` OAuth redirects now go through `allowInsecureRedirectUri` instead of a pnpm patch. The plugin now builds against Velocity API 4.4.1, which needs Java 25 on the proxy. The website now runs its database migrations on startup instead of through an entrypoint script, runs as a non-root user in Docker, and checks the origin of cross-site form submissions again (OAuth token requests are exempt).
