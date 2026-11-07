import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Hidden STEM portfolio page and its files: keep crawlers out.
      disallow: ['/stem-portfolio', '/stem-portfolio/'],
    },
    sitemap: 'https://matthewkim.dev/sitemap.xml',
  };
}
