---
"mcid": minor
---

Clean up the website, docs and plugin, and fix the sign-in bugs that turned up along the way. Self-hosters should update the website and the plugin together.

Before you update:

- `BETTER_AUTH_SECRET` and `PUBLIC_BASE_URL` must be set, or the website does not start. `BETTER_AUTH_URL`, `PUBLIC_API_URL` and `REDIS_URL` are no longer read, and Redis is no longer needed.
- `ADDRESS_HEADER` must name the header that carries the visitor's IP address. Login attempts are limited per address, so a wrong header makes all visitors share one limit.
- The accounts that own `MCID_API_KEY` and the plugin's API key must exist and must not be banned, or the API answers 403.
- The website runs a database migration when it starts. It deletes the unused `mcuser` table and moves API key limits to a new format. Existing limits keep their values.
- `api-endpoint` in the plugin's `config.yml` must start with `http://` or `https://`.

What changes:

- A code stops working after 5 wrong attempts. The API then answers 410, and the app has to request a new code.
- An account can have at most 10 API keys.
- App logos must use an `https` address.
- Banning a user now also ends the access of connected apps. The ban reason is optional, and a ban without an end date is permanent.
- Admins can change the limit of an API key on the key's page.
- The website logs one line per request, including page requests. If you filter the JSON logs, update these fields:
  - `endpoint` is now `path`.
  - `statusCode` is now `status`.
  - `duration` in milliseconds is now `durationMs`.
  - `time` is now `timestamp`.
  - `err` is now `error`.
  - `env` is now `environment`.
  - `apiKeyId`, `apiKeyFingerprint` and `reason` are now inside `auth`.
  - `level` is a word such as `warn` instead of a number. Refused API calls (4xx) are now `warn`, and server errors (5xx) are `error`.
  - `type` and `msg` are gone. Use `operation` for the API call's name, such as `codes.verify`.
- The website sends a stricter Content Security Policy without `unsafe-inline` for scripts.
