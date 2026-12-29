import { siteUrl } from "../links";

const hidden = ["404"];
const routes = Object.keys(import.meta.glob("./*.astro"))
  .map((file) => file.slice(2, -".astro".length))
  .filter((name) => !hidden.includes(name))
  .map((name) => siteUrl(name === "index" ? "/" : `/${name}/`))
  .sort();

export function GET() {
  const urls = routes.map((url) => `  <url><loc>${url}</loc></url>`).join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
}
