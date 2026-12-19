import type { RequestHandler } from "./$types";

const pages = ["", "/login", "/compare"];

export const GET: RequestHandler = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((path) => `  <url><loc>https://mc-id.com${path}</loc></url>`).join("\n")}
</urlset>`,
    { headers: { "Content-Type": "application/xml" } }
  );
