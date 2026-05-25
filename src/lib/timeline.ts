import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { fetchRepoCommits, type GithubCommit } from './github';
import { getProject, getProjects } from './content';
import { getGithubRepoForProject } from './project-meta';

export interface TimelineEntry {
  id: string;
  date: string;
  title: string;
  description: string;
  commitSha?: string;
  commitUrl?: string;
  content: string;
  published: boolean;
  source: 'written' | 'github';
}

function timelineDir(projectSlug: string): string {
  return path.join(process.cwd(), 'content', 'projects', projectSlug, 'timeline');
}

export function getWrittenTimelineEntries(projectSlug: string): TimelineEntry[] {
  const dir = timelineDir(projectSlug);
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.mdx'))
    .map((file) => {
      const id = file.replace(/\.mdx$/, '');
      const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
      const sha = data.commitSha ? String(data.commitSha).slice(0, 7) : undefined;
      return {
        id,
        date: String(data.date || ''),
        title: String(data.title || ''),
        description: String(data.description || ''),
        commitSha: sha,
        commitUrl: data.commitUrl ? String(data.commitUrl) : undefined,
        content: content.trim(),
        published: data.published !== false,
        source: 'written' as const,
      };
    })
    .filter((e) => e.published)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getProjectTimeline(
  projectSlug: string,
  includeGithub = true
): Promise<{ entries: TimelineEntry[]; repo: string | null }> {
  const project = getProject(projectSlug);
  if (!project) return { entries: [], repo: null };

  const repo = getGithubRepoForProject(project);
  const written = getWrittenTimelineEntries(projectSlug);
  const coveredShas = new Set(
    written.map((e) => e.commitSha?.toLowerCase()).filter(Boolean)
  );

  let entries: TimelineEntry[] = [...written];

  if (includeGithub && repo) {
    const commits = await fetchRepoCommits(repo);
    for (const commit of commits) {
      if (coveredShas.has(commit.sha.toLowerCase())) continue;
      entries.push({
        id: `commit-${commit.sha}`,
        date: commit.date,
        title: commit.title,
        description: commit.message.split('\n').slice(1).join(' ').trim() || commit.title,
        commitSha: commit.sha,
        commitUrl: commit.url,
        content: '',
        published: true,
        source: 'github',
      });
    }
  }

  entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return { entries, repo };
}

export function getProjectsWithGithub() {
  return getProjects()
    .map((p) => ({ project: p, repo: getGithubRepoForProject(p) }))
    .filter((x) => x.repo);
}

export function getProjectSlugForRepo(fullName: string): string | null {
  const normalized = fullName.toLowerCase();
  for (const { project, repo } of getProjectsWithGithub()) {
    if (repo?.toLowerCase() === normalized) return project.slug;
  }
  return null;
}

export function listAllTimelineEntriesAdmin(projectSlug: string): TimelineEntry[] {
  const dir = timelineDir(projectSlug);
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.mdx'))
    .map((file) => {
      const id = file.replace(/\.mdx$/, '');
      const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
      return {
        id,
        date: String(data.date || ''),
        title: String(data.title || ''),
        description: String(data.description || ''),
        commitSha: data.commitSha ? String(data.commitSha).slice(0, 7) : undefined,
        commitUrl: data.commitUrl ? String(data.commitUrl) : undefined,
        content: content.trim(),
        published: data.published !== false,
        source: 'written' as const,
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function buildTimelineMdx(entry: {
  title: string;
  date: string;
  description: string;
  commitSha?: string;
  commitUrl?: string;
  published: boolean;
  content: string;
}): string {
  const escape = (v: string) => v.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  let yaml = '---\n';
  yaml += `title: "${escape(entry.title)}"\n`;
  yaml += `date: "${entry.date}"\n`;
  yaml += `description: "${escape(entry.description)}"\n`;
  if (entry.commitSha) yaml += `commitSha: "${entry.commitSha}"\n`;
  if (entry.commitUrl) yaml += `commitUrl: "${entry.commitUrl}"\n`;
  yaml += `published: ${entry.published}\n`;
  yaml += '---\n\n';
  return yaml + (entry.content || '').trim() + '\n';
}

export function saveTimelineEntry(projectSlug: string, id: string, mdx: string, previousId?: string) {
  const dir = timelineDir(projectSlug);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const safeId = id.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-');
  if (previousId && previousId !== safeId) {
    const oldPath = path.join(dir, `${previousId}.mdx`);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }
  fs.writeFileSync(path.join(dir, `${safeId}.mdx`), mdx, 'utf8');
  return safeId;
}

export function deleteTimelineEntry(projectSlug: string, id: string): boolean {
  const fp = path.join(timelineDir(projectSlug), `${id}.mdx`);
  if (!fs.existsSync(fp)) return false;
  fs.unlinkSync(fp);
  return true;
}

export type { GithubCommit };
