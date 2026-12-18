// Current canonical origin. Update this and robots.txt when a custom domain is connected.
export const SITE_ORIGIN = "https://mazen-personal-brand.vercel.app";
export const SITE_URL = `${SITE_ORIGIN}/`;
export const SITE_NAME = "مازن القدومي";
export const articleUrl = (slug: string) => `${SITE_ORIGIN}/articles/${encodeURIComponent(slug)}`;
