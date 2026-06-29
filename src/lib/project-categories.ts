export const PROJECT_CATEGORIES = ['origami', 'research', 'coding', 'builds'] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  research: 'Research',
  origami: 'Origami',
  coding: 'Coding',
  builds: 'Builds',
};

export const FUN_PAGE_ORDER = [
  'impossible-bridge-simulator',
  'useless-facts',
  'tier-list',
  'hot-takes',
  'animal-corner',
  'currently',
  'would-you-rather',
] as const;

export type FunPageSlug = (typeof FUN_PAGE_ORDER)[number];

export function funPath(slug: string): string {
  return `/fun/${slug}`;
}

export const ORIGAMI_GALLERY_URL =
  'https://www.flickr.com/photos/199674925@N06/albums';

export function isProjectCategory(value: string): value is ProjectCategory {
  return (PROJECT_CATEGORIES as readonly string[]).includes(value);
}

export const COMPLETE_PROJECT_SLUGS = new Set([
  'miura-ori',
  'origami-strain',
  'metamaterial-generator',
  'scio-ly',
  'teamy',
  'bell-plus',
  'trytrim',
]);

export function isCompleteProject(slug: string): boolean {
  return COMPLETE_PROJECT_SLUGS.has(slug);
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
  research: ['miura-ori', 'origami-strain', 'fea', 'metamaterial-generator'],
  coding: ['bell-plus', 'scio-ly', 'teamy', 'trytrim'],
  builds: ['wind-blocker', 'air-trajectory', 'boomilever'],
};

export interface ProjectNavItem {
  slug: string;
  title: string;
  category: ProjectCategory;
}

export interface FunNavItem {
  slug: string;
  title: string;
}

export function sortFunPagesForNav(pages: FunNavItem[]): FunNavItem[] {
  return [...pages].sort((a, b) => {
    const ai = FUN_PAGE_ORDER.indexOf(a.slug as FunPageSlug);
    const bi = FUN_PAGE_ORDER.indexOf(b.slug as FunPageSlug);
    if (ai === -1 && bi === -1) return a.title.localeCompare(b.title);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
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
