import { DATABASE_URL } from "$app/env/private";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "#lib/shared/db/schema";

const client = postgres(DATABASE_URL);

export const db = drizzle(client, { schema });
export type DB = typeof db;
