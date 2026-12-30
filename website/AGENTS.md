# mc-id-website

Instructions for AI coding agents working in this repository.

<!-- evlog:start -->

## Logging with evlog

This project uses [evlog](https://evlog.dev). Follow these rules when you add or change logging.

**One wide event per operation.** A request, a job, or a user action produces one event carrying
everything about it, not one log line per step.

- Get the request logger with `event.locals.log`, or `useLogger()` from `evlog/sveltekit` below the handler.
- Add context as you learn it: `log.set({ user: { id, plan }, cart: { items, total } })`.
- Group related fields into objects. Never flat abbreviations like `{ uid, n, t }`.
- Never pass a raw body (`log.set({ user: body })` leaks passwords). List fields explicitly.
- Total request duration is computed at emit; time individual upstream or model hops by hand when you need per-hop numbers.
- For deferred or `waitUntil` work tied to a request, use `log.fork('label', fn)` when your integration provides it instead of mutating the request logger after the response. On Cloudflare Workers, create a separate `createRequestLogger({ operation, waitUntil: ctx.waitUntil.bind(ctx) })`, set `_parentRequestId`, record errors with `log.error(error)` and call `log.emit()` in `finally`, and register the work with `ctx.waitUntil()`. That logger emits through the global drain, so configure the drain with `initWorkersLogger({ drain })`: a drain passed only to `withEvlog(handler, { drain })` never sees it.
- `log.debug()` is for step detail and is stripped from production builds.
- In tests, silence console output with `initLogger({ silent: true })`, not `enabled: false`, when you still want events to drain or reach `useLogger()`.

**Errors are structured, never bare.**

```ts
throw createError({
  message: "Payment failed",
  status: 402,
  why: "Card declined by the issuer",
  fix: "Use a different payment method",
  internal: { correlationId } // drains only, never reaches the client
});
```

Never `throw new Error(...)`. Never `console.error(e); throw e`; use `log.error(e)`.
When the same error appears in three or more places, promote it to `defineErrorCatalog()`.

**Sensitive actions get an audit trail.** Call `log.audit({ action, actor, target, outcome })`
on anything that changes permissions, money, or personal data. Audit entries are never sampled.
Use database row IDs in `target.id`, never raw bearer or invite tokens (`id` is not a secret key name).

**Never log** passwords, tokens, API keys, full card numbers, raw URL secrets, or session JWTs.
Redaction is on in production (`NODE_ENV=production`), not in dev, and is a safety net, not a substitute for choosing fields yourself.

Check coverage with `pnpm evlog map --no-write` (or `npx evlog map --no-write`). Diagnose setup with `pnpm evlog doctor` (or `npx evlog doctor`).
Deeper guidance is in the `review-logging-patterns` skill. Read it before a logging change.
<!-- evlog:end -->
