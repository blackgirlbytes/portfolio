export const pagesUrl = "https://blackgirlbytes.github.io/portfolio/";
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = domain ? `https://${domain}/` : pagesUrl;
