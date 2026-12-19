import { REDIS_URL } from "$app/env/private";
import { createClient } from "redis";

const redis = createClient({
  url: REDIS_URL
});

redis.on("error", (err) => console.error("Redis Client Error", err));

await redis.connect();

export { redis };
