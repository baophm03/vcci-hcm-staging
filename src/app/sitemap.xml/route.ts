import links from "@links/index";
import { generateSitemaps } from "../sitemaps/sitemap";

const SITE_URL = links.siteURL.replace(/\/+$/, "");

export async function GET() {
  const sitemaps = await generateSitemaps();
  const lastmod = new Date().toISOString();

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps
  .map(({ id }) => `  <sitemap>\n    <loc>${SITE_URL}/sitemaps/sitemap/${id}.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>`)
  .join("\n")}
</sitemapindex>
`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
