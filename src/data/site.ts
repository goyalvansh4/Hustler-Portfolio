/* Every public address lives here. When a domain moves, change it once: the
   links, canonical tag, share tags and structured data all read this file, and
   src/test/domains.test.ts fails if robots.txt or the sitemap fall behind. */
export const SITE_URL = "https://aboutvansh.vercel.app";

const GODEVELOPERS = "godevelopers.space";

/** gd("labs") → https://labs.godevelopers.space/ */
export const gd = (subdomain?: string, path = "/") =>
  `https://${subdomain ? `${subdomain}.` : ""}${GODEVELOPERS}${path}`;

/** The product he works on at Digital Umbrella. */
export const OOULET = "https://ooulet.com/";

/** What a visitor reads next to a link: no protocol, path or trailing slash. */
export const hostOf = (url: string) => new URL(url).host;
