export const PROJECT_CATEGORIES = ['research', 'origami', 'coding', 'builds', 'fun'] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  research: 'Research',
  origami: 'Origami',
  coding: 'Coding',
  builds: 'Builds',
  fun: 'Fun',
};

export const ORIGAMI_GALLERY_URL =
  'https://www.flickr.com/photos/199674925@N06/albums';

export function isProjectCategory(value: string): value is ProjectCategory {
  return (PROJECT_CATEGORIES as readonly string[]).includes(value);
}

export function projectPath(project: { category: ProjectCategory; slug: string }): string {
  return `/projects/${project.category}/${project.slug}`;
}

export function categoryPath(category: ProjectCategory): string {
  return `/projects/${category}`;
}

/** Display order for project links within each category subnav. */
export const CATEGORY_PROJECT_ORDER: Record<
  Exclude<ProjectCategory, 'origami'>,
  string[]
> = {
  research: ['asi', 'cad', 'fea', 'pinn'],
  coding: ['andesite-trade', 'bell-plus', 'scio-ly', 'teamy', 'trytrim', 'lahsscioly'],
  builds: ['wind-blocker', 'air-trajectory', 'boomilever'],
  fun: ['useless-facts', 'tier-list', 'hot-takes', 'animal-corner', 'currently', 'would-you-rather'],
};

export interface ProjectNavItem {
  slug: string;
  title: string;
  category: ProjectCategory;
}

export function sortProjectsForNav(
  projects: ProjectNavItem[],
  category: Exclude<ProjectCategory, 'origami'>
): ProjectNavItem[] {
  const order = CATEGORY_PROJECT_ORDER[category];
  return [...projects]
    .filter((p) => p.category === category)
    .sort((a, b) => {
      const ai = order.indexOf(a.slug);
      const bi = order.indexOf(b.slug);
      if (ai === -1 && bi === -1) return a.title.localeCompare(b.title);
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
}
