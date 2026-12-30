import { Readable } from "node:stream";
import { auth } from "#lib/server/auth";
import type { RequestHandler } from "./$types";
import { fetchPublic } from "./fetch-public";

const MAX_BYTES = 5 * 1024 * 1024;

async function* limitSize(body: Readable) {
  let size = 0;
  for await (const chunk of body) {
    size += chunk.length;
    if (size > MAX_BYTES) throw new Error("Image too large");
    yield chunk;
  }
}

// App logos load through here, so visitors' IP addresses stay hidden from the hosts that app developers choose.
export const GET: RequestHandler = async ({ request, url }) => {
  if (!(await auth.api.getSession({ headers: request.headers }))) {
    return new Response("Sign in to load images", { status: 401 });
  }

  const imageUrl = URL.parse(url.searchParams.get("url") ?? "");
  if (!imageUrl) return new Response("Missing or invalid 'url' query parameter", { status: 400 });

  const image = await fetchPublic(imageUrl, AbortSignal.timeout(5000)).catch(() => null);
  // Only the first type is passed on: browsers would pick the last one of "image/png, text/html".
  const contentType = image?.headers["content-type"]?.match(/^image\/[\w.+-]+/i)?.[0];
  if (image?.statusCode !== 200 || !contentType || Number(image.headers["content-length"] ?? 0) > MAX_BYTES) {
    image?.destroy();
    return new Response("Could not load an image from this address", { status: 502 });
  }

  return new Response(Readable.toWeb(Readable.from(limitSize(image))) as ReadableStream, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "private, max-age=86400",
      // An SVG opened directly must not run scripts.
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; sandbox"
    }
  });
};
