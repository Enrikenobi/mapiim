// Endereço público usado em links absolutos (canônico, sitemap, compartilhamento).
export const site=process.env.NEXT_PUBLIC_SITE_URL
 ??(process.env.VERCEL_PROJECT_PRODUCTION_URL?'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL:'https://mapiim.vercel.app');
