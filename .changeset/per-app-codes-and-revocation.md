---
"mcid": major
---

Every app now gets its own verification code, and the kick message lists each code next to its app's name, with MC-ID's own account-link code labelled "MC-ID (link account)". Before, all apps with a pending request shared one code, so an app could take the code a player typed into it and use it to link that player's Minecraft account to another MC-ID account. `GET /api/v1/plugin/code/{userId}` now returns `{ codes: [{ app, code }] }` instead of `{ code }`, so self-hosters must update the plugin and the website together. API key names are shown to players and must be 5 to 32 characters of letters, numbers, spaces and `. _ ' -`, without MC-ID or Mojang in the name.

Deauthorizing or reporting an app now also revokes the access and refresh tokens it holds for you, including ones a token refresh issues while you deauthorize. Before, the app's refresh token kept working.

Linking, unlinking and choosing a primary Minecraft account no longer race with each other, and moving a primary account to another MC-ID account makes the previous owner's newest remaining account their primary. A Minecraft account not found while unlinking or making it primary now returns 404 instead of 500.
