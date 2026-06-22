import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  CATEGORY_LABELS,
  ORIGAMI_GALLERY_URL,
  isProjectCategory,
  projectPath,
  sortProjectsForNav,
  type ProjectCategory,
} from '@/lib/project-categories';
import { getProjectsByCategory } from '@/lib/content';
import ProjectBreadcrumbs from '../ProjectBreadcrumbs';

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  return [
    { category: 'research' },
    { category: 'origami' },
    { category: 'coding' },
    { category: 'builds' },
  ];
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
    return (
      <div>
        <ProjectBreadcrumbs
          items={[{ label }]}
        />
        <h2 className="section-bar">{label}</h2>
        <p className="lede">
          Origami models and crease-pattern designs. Photos are hosted on Flickr.
        </p>
        <p className="project-links">
          <a href={ORIGAMI_GALLERY_URL} target="_blank" rel="noopener noreferrer">
            View Flickr albums →
          </a>
        </p>
      </div>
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
