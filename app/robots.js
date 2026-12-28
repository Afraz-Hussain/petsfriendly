// app/robots.js : makes /robots.txt
import { SITE } from "./seo";

export default function robots() {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE.url}/sitemap.xml` };
}