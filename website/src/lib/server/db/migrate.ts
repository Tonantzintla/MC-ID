import path from "node:path";
import { DATABASE_URL } from "$app/env/private";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

export async function runMigrations() {
  const migrationsFolder = path.resolve(process.cwd(), "drizzle");
  console.info(`[Migrate] Running migrations from ${migrationsFolder}`);

  // Own single-connection client, so the app's pool isn't held up by a long migration.
  await using client = postgres(DATABASE_URL, { max: 1 });

  // Throws on failure, which stops startup: the app never runs against a half-migrated schema.
  await migrate(drizzle(client), { migrationsFolder });
  console.info("[Migrate] All migrations complete");
}
