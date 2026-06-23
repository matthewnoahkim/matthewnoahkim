import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import readingTime from 'reading-time';
import { isProjectCategory, type ProjectCategory } from './project-categories';

const contentDirectory = path.join(process.cwd(), 'content');

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  published: boolean;
  readingTime: string;
  content: string;
}

export interface Project {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  links: {
    demo?: string;
    github?: string;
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
        description: data.description || '',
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

    return {
      slug,
      title: data.title || '',
      description: data.description || '',
      tags: data.tags || [],
      links: data.links || {},
      featured: data.featured || false,
      category: isProjectCategory(data.category) ? data.category : 'coding',
      content,
    } as Project;
  });

  return projects;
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

export interface FunPage {
  slug: string;
  title: string;
  description: string;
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
      description: data.description || '',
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

