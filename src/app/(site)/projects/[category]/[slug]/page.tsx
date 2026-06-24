import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProject, getProjectLinkItems, getProjects } from '@/lib/content';
import {
  CATEGORY_LABELS,
  isCompleteProject,
  isProjectCategory,
} from '@/lib/project-categories';
import { MDXContent } from '@/lib/mdx';
import ProjectBreadcrumbs from '../../ProjectBreadcrumbs';

interface ProjectPageProps {
  params: Promise<{ category: string; slug: string }>;
}

export async function generateStaticParams() {
  return getProjects().map((project) => ({
    category: project.category,
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.title,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { category: categoryParam, slug } = await params;

  if (!isProjectCategory(categoryParam)) {
    notFound();
  }

  const project = getProject(slug);

  if (!project || project.category !== categoryParam) {
    notFound();
  }

  const linkItems = getProjectLinkItems(project);

  return (
    <article>
      <ProjectBreadcrumbs
        items={[
          { label: CATEGORY_LABELS[project.category] },
          { label: project.title },
        ]}
      />

      <h2 className="section-bar">{project.title}</h2>

      {linkItems.length > 0 && isCompleteProject(slug) && (
        <p className="project-links">
          {linkItems.map((link, index) => (
            <span key={link.url}>
              {index > 0 && <span className="footer-sep"> · </span>}
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            </span>
          ))}
        </p>
      )}

      <hr />

      {isCompleteProject(slug) ? (
        <MDXContent source={project.content} />
      ) : (
        <p className="empty-note">Check back later.</p>
      )}
    </article>
  );
}
