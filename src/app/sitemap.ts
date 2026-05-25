import { MetadataRoute } from 'next';
import { getBlogPosts, getProjects } from '@/lib/content';
import { projectHasTimeline } from '@/lib/project-meta';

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

  const projectRoutes = projects.flatMap((project) => {
    const routes: MetadataRoute.Sitemap = [
      {
        url: `${baseUrl}/projects/${project.slug}`,
        lastModified: new Date(),
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      },
    ];
    if (projectHasTimeline(project)) {
      routes.push({
        url: `${baseUrl}/projects/${project.slug}/timeline`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.65,
      });
    }
    return routes;
  });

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
      url: `${baseUrl}/projects`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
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

  return [...staticRoutes, ...blogRoutes, ...projectRoutes];
}

