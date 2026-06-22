import fs from 'fs';
import { isProjectCategory, type ProjectCategory } from './project-categories';
import path from 'path';
import matter from 'gray-matter';

const CONTENT_DIR = path.join(process.cwd(), 'content');

export type ContentType = 'blog' | 'projects';

export interface BlogFields {
  title: string;
  description: string;
  tags: string[];
  date: string;
  published: boolean;
}

export interface ProjectFields {
  title: string;
  description: string;
  tags: string[];
  featured: boolean;
  category: ProjectCategory;
  demoLink: string;
  githubLink: string;
}

export interface ContentListItem {
  slug: string;
  title: string;
  description?: string;
  date?: string;
  published?: boolean;
  featured?: boolean;
  category?: string;
}

function contentDir(type: ContentType): string {
  return path.join(CONTENT_DIR, type);
}

function filePath(type: ContentType, slug: string): string {
  return path.join(contentDir(type), `${slug}.mdx`);
}

export function listContent(type: ContentType): ContentListItem[] {
  const dir = contentDir(type);
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.mdx'))
    .map((file) => {
      const slug = file.replace(/\.mdx$/, '');
      const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
      return {
        slug,
        title: data.title || slug,
        description: data.description,
        date: data.date,
        published: data.published !== false,
        featured: data.featured || false,
        category: data.category,
      };
    })
    .sort((a, b) => {
      if (type === 'blog') {
        return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
      }
      return a.title.localeCompare(b.title);
    });
}

export function readContent(type: ContentType, slug: string) {
  const fp = filePath(type, slug);
  if (!fs.existsSync(fp)) return null;
  const { data, content } = matter(fs.readFileSync(fp, 'utf8'));
  return { slug, frontmatter: data, content: content.trim() };
}

function escapeYaml(value: string): string {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export function buildBlogMdx(fields: BlogFields, body: string): string {
  const tags = fields.tags.map((t) => `"${escapeYaml(t)}"`).join(', ');
  return `---
title: "${escapeYaml(fields.title)}"
date: "${fields.date}"
description: "${escapeYaml(fields.description)}"
tags: [${tags}]
published: ${fields.published}
---

${body.trim()}
`;
}

export function buildProjectMdx(fields: ProjectFields, body: string): string {
  const tags = fields.tags.map((t) => `"${escapeYaml(t)}"`).join(', ');
  let links = '';
  if (fields.demoLink || fields.githubLink) {
    links = 'links:\n';
    if (fields.demoLink) links += `  demo: "${escapeYaml(fields.demoLink)}"\n`;
    if (fields.githubLink) links += `  github: "${escapeYaml(fields.githubLink)}"\n`;
  }
  return `---
title: "${escapeYaml(fields.title)}"
description: "${escapeYaml(fields.description)}"
tags: [${tags}]
${links}featured: ${fields.featured}
category: "${fields.category}"
---

${body.trim()}
`;
}

export function saveContent(
  type: ContentType,
  slug: string,
  mdx: string,
  previousSlug?: string
): void {
  const dir = contentDir(type);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const normalized = slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-');
  if (!normalized) throw new Error('Invalid slug');

  if (previousSlug && previousSlug !== normalized) {
    const oldPath = filePath(type, previousSlug);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }

  fs.writeFileSync(filePath(type, normalized), mdx, 'utf8');
}

export function deleteContent(type: ContentType, slug: string): boolean {
  const fp = filePath(type, slug);
  if (!fs.existsSync(fp)) return false;
  fs.unlinkSync(fp);
  return true;
}

export function parseBlogFrontmatter(data: Record<string, unknown>): BlogFields {
  return {
    title: String(data.title || ''),
    description: String(data.description || ''),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    date: String(data.date || new Date().toISOString().split('T')[0]),
    published: data.published !== false,
  };
}

export function parseProjectFrontmatter(data: Record<string, unknown>): ProjectFields {
  const links = (data.links || {}) as { demo?: string; github?: string };
  return {
    title: String(data.title || ''),
    description: String(data.description || ''),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    featured: Boolean(data.featured),
    category: isProjectCategory(String(data.category)) ? (data.category as ProjectCategory) : 'coding',
    demoLink: links.demo || '',
    githubLink: links.github || '',
  };
}
