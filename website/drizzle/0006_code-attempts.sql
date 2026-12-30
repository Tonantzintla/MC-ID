-- Hand-ordered: drizzle-kit drops the table first, which fails on the foreign key.
ALTER TABLE "verification_codes" DROP CONSTRAINT "verification_codes_mcuser_id_mcuser_mcid_fk";--> statement-breakpoint
DROP TABLE "mcuser";--> statement-breakpoint
DROP INDEX "mc_user_app_idx";--> statement-breakpoint
DROP INDEX "code_app_idx";--> statement-breakpoint
DROP INDEX "report_status_idx";--> statement-breakpoint
ALTER TABLE "verification_codes" ADD COLUMN "attempts" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX "verification_codes_mcuser_idx" ON "verification_codes" USING btree ("mcuser_id");--> statement-breakpoint
-- The key plugin's own limiter only resets after a full window without requests. The refill counter resets every window.
UPDATE "apikey" SET "rate_limit_enabled" = false, "remaining" = "rate_limit_max", "refill_amount" = "rate_limit_max", "refill_interval" = "rate_limit_time_window" WHERE "rate_limit_enabled" AND "remaining" IS NULL AND "rate_limit_max" > 0 AND "rate_limit_time_window" > 0;
