import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  CATEGORY_LABELS,
  PROJECT_CATEGORIES,
  isProjectCategory,
  projectPath,
  sortProjectsForNav,
  type ProjectCategory,
} from '@/lib/project-categories';
import { getCategoryPage, getProjectsByCategory } from '@/lib/content';
import { MDXContent } from '@/lib/mdx';
import ProjectBreadcrumbs from '../ProjectBreadcrumbs';

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  return PROJECT_CATEGORIES.map((category) => ({ category }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  if (!isProjectCategory(category)) return {};
  return {
    title: CATEGORY_LABELS[category],
    description: `${CATEGORY_LABELS[category]} projects.`,
  };
}

export default async function ProjectCategoryPage({ params }: CategoryPageProps) {
  const { category: categoryParam } = await params;

  if (!isProjectCategory(categoryParam)) {
    notFound();
  }

  const category = categoryParam as ProjectCategory;
  const label = CATEGORY_LABELS[category];

  if (category === 'origami') {
    const page = getCategoryPage('origami');

    if (!page) {
      notFound();
    }

    return (
      <article>
        <ProjectBreadcrumbs items={[{ label: page.title }]} />
        <h2 className="section-bar">{page.title}</h2>
        <hr />
        <MDXContent source={page.content} />
      </article>
    );
  }

  const projects = sortProjectsForNav(
    getProjectsByCategory(category).map((p) => ({
      slug: p.slug,
      title: p.title,
      category: p.category,
    })),
    category
  );

  return (
    <div>
      <ProjectBreadcrumbs
        items={[{ label }]}
      />
      <h2 className="section-bar">{label}</h2>
      <p className="lede">Select a project from the menu, or browse below.</p>

      {projects.length > 0 ? (
        <ul className="entry-list">
          {projects.map((project) => (
            <li key={project.slug}>
              <Link href={projectPath(project)}>
                <strong>{project.title}</strong>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-note">No projects in this category yet.</p>
      )}
    </div>
  );
}
