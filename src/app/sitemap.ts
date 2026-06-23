import { MetadataRoute } from 'next';
import { getBlogPosts, getFunPages, getProjects } from '@/lib/content';
import { PROJECT_CATEGORIES, categoryPath, funPath, projectPath } from '@/lib/project-categories';
const baseUrl = 'https://matthewkim.dev';

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getBlogPosts();
  const projects = getProjects();

  const blogRoutes = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const categoryRoutes = PROJECT_CATEGORIES.map((category) => ({
    url: `${baseUrl}${categoryPath(category)}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }));

  const projectRoutes = projects.map((project) => ({
    url: `${baseUrl}${projectPath(project)}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const funRoutes = getFunPages().map((page) => ({
    url: `${baseUrl}${funPath(page.slug)}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  }));

  const staticRoutes = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/fun`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/uses`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    },
  ];

  return [...staticRoutes, ...blogRoutes, ...categoryRoutes, ...projectRoutes, ...funRoutes];
}
