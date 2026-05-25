import { parseGithubRepo } from './github';

export interface ProjectLinks {
  demo?: string;
  github?: string;
}

export interface ProjectLike {
  slug: string;
  links: ProjectLinks;
}

export function getGithubRepoForProject(project: ProjectLike): string | null {
  return parseGithubRepo(project.links.github);
}

export function projectHasTimeline(project: ProjectLike): boolean {
  return Boolean(getGithubRepoForProject(project));
}
