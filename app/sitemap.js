// app/sitemap.js : makes /sitemap.xml
import { PAGES, SITE } from "./seo";

export default function sitemap() {
  return Object.keys(PAGES).map((path) => ({ url: `${SITE.url}${path === "/" ? "" : path}` }));
}