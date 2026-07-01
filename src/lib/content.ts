import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import readingTime from 'reading-time';
import { isProjectCategory, CATEGORY_LABELS, type ProjectCategory } from './project-categories';

const contentDirectory = path.join(process.cwd(), 'content');

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  published: boolean;
  readingTime: string;
  content: string;
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface Project {
  slug: string;
  title: string;
  tags: string[];
  links: {
    demo?: string;
    github?: string;
    additional?: ProjectLink[];
  };
  featured: boolean;
  category: ProjectCategory;
  content: string;
}

export function getBlogPosts(): BlogPost[] {
  const blogDir = path.join(contentDirectory, 'blog');
  
  if (!fs.existsSync(blogDir)) {
    return [];
  }

  const files = fs.readdirSync(blogDir).filter((file) => file.endsWith('.mdx'));

  const posts = files
    .map((file) => {
      const filePath = path.join(blogDir, file);
      const fileContents = fs.readFileSync(filePath, 'utf8');
      const { data, content } = matter(fileContents);
      const slug = file.replace(/\.mdx$/, '');
      const stats = readingTime(content);

      return {
        slug,
        title: data.title || '',
        date: data.date || '',
        tags: data.tags || [],
        published: data.published !== false,
        readingTime: stats.text,
        content,
      } as BlogPost;
    })
    .filter((post) => post.published)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return posts;
}

export function getBlogPost(slug: string): BlogPost | null {
  const posts = getBlogPosts();
  return posts.find((post) => post.slug === slug) || null;
}

export function getProjects(): Project[] {
  const projectsDir = path.join(contentDirectory, 'projects');
  
  if (!fs.existsSync(projectsDir)) {
    return [];
  }

  const files = fs.readdirSync(projectsDir).filter((file) => file.endsWith('.mdx'));

  const projects = files.map((file) => {
    const filePath = path.join(projectsDir, file);
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(fileContents);
    const slug = file.replace(/\.mdx$/, '');

    const links = (data.links || {}) as {
      demo?: string;
      github?: string;
      additional?: { label?: string; url?: string }[];
    };

    return {
      slug,
      title: data.title || '',
      tags: data.tags || [],
      links: {
        demo: links.demo,
        github: links.github,
        additional: Array.isArray(links.additional)
          ? links.additional
              .filter((item) => item.label && item.url)
              .map((item) => ({ label: String(item.label), url: String(item.url) }))
          : undefined,
      },
      featured: data.featured || false,
      category: isProjectCategory(data.category) ? data.category : 'coding',
      content,
    } as Project;
  });

  return projects;
}

export function getProjectLinkItems(project: Project): ProjectLink[] {
  const items: ProjectLink[] = [];

  if (project.links.demo) {
    items.push({
      label: project.category === 'coding' ? 'Visit site' : 'Live Demo',
      url: project.links.demo,
    });
  }

  if (project.links.github) {
    items.push({ label: 'Source Code', url: project.links.github });
  }

  if (project.links.additional) {
    items.push(...project.links.additional);
  }

  return items;
}

export function getProject(slug: string): Project | null {
  const projects = getProjects();
  return projects.find((project) => project.slug === slug) || null;
}

export function getFeaturedProjects(): Project[] {
  return getProjects().filter((project) => project.featured);
}

export function getProjectsByCategory(category: ProjectCategory): Project[] {
  return getProjects().filter((project) => project.category === category);
}

export interface CategoryPage {
  slug: ProjectCategory;
  title: string;
  content: string;
}

export function getCategoryPage(category: ProjectCategory): CategoryPage | null {
  const filePath = path.join(contentDirectory, 'categories', `${category}.mdx`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const fileContents = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(fileContents);

  return {
    slug: category,
    title: data.title || CATEGORY_LABELS[category],
    content,
  };
}

export interface FunPage {
  slug: string;
  title: string;
  tags: string[];
  content: string;
}

export function getFunPages(): FunPage[] {
  const funDir = path.join(contentDirectory, 'fun');

  if (!fs.existsSync(funDir)) {
    return [];
  }

  const files = fs.readdirSync(funDir).filter((file) => file.endsWith('.mdx'));

  return files.map((file) => {
    const filePath = path.join(funDir, file);
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(fileContents);
    const slug = file.replace(/\.mdx$/, '');

    return {
      slug,
      title: data.title || '',
      tags: data.tags || [],
      content,
    } as FunPage;
  });
}

export function getFunPage(slug: string): FunPage | null {
  const pages = getFunPages();
  return pages.find((page) => page.slug === slug) || null;
}

export function getAllTags(items: { tags: string[] }[]): string[] {
  const tags = new Set<string>();
  items.forEach((item) => {
    item.tags.forEach((tag) => tags.add(tag));
  });
  return Array.from(tags).sort();
}

