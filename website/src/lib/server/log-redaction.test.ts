import { DrizzleQueryError } from "drizzle-orm";
import { createRequestLogger, initLogger, toLoggerConfig } from "evlog";
import { expect, test } from "vitest";
import config from "../../../evlog.config";

test("secrets stay out of the log", () => {
  initLogger({ ...toLoggerConfig(config), silent: true, drain: () => {} });

  const log = createRequestLogger({ method: "GET", path: "/api/auth/reset-password/s3cret-1" });
  log.set({ headers: { "x-api-key": "s3cret-2", authorization: "s3cret-3" }, apiKey: "s3cret-4", token: "s3cret-5" });
  log.error(
    new Error("Internal Server Error", {
      cause: new DrizzleQueryError("select 1 where code = $1", ["s3cret-6", "s3cret-7\ns3cret-8"], new Error("down"))
    })
  );
  const event = log.emit();

  expect(event).toMatchObject({ path: "/api/auth/reset-password/[REDACTED]", level: "error" });
  expect(JSON.stringify(event)).toContain("select 1 where code = $1");
  expect(JSON.stringify(event)).not.toContain("s3cret");
});
