import { char, index, integer, pgTable, serial, text, timestamp, unique } from "drizzle-orm/pg-core";
import { apikey } from "./auth-schema";

export const verificationCodes = pgTable(
  "verification_codes",
  {
    id: serial("id").primaryKey(),
    code: char("code", { length: 6 }),
    attempts: integer("attempts").default(0).notNull(),
    expiration: timestamp("expiration").notNull(),

    mcuserId: text("mcuser_id").notNull(),
    appApiKeyId: text("app_api_key_id")
      .notNull()
      .references(() => apikey.id, { onDelete: "cascade" }),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull()
  },
  (table) => [
    index("verification_codes_mcuser_idx").on(table.mcuserId),
    unique("verification_codes_app_user_unique").on(table.appApiKeyId, table.mcuserId)
  ]
);
