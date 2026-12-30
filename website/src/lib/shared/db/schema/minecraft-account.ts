import { boolean, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export const minecraftAccount = pgTable("minecraft_account", {
  id: text("id")
    .primaryKey()
    .$default(() => crypto.randomUUID()),
  uuid: text("uuid").notNull().unique(),
  username: text("username").notNull(),
  primary: boolean("primary").notNull().default(false),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull()
});
