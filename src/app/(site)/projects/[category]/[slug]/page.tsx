import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProject, getProjects } from '@/lib/content';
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
    description: project.description,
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

  return (
    <article>
      <ProjectBreadcrumbs
        items={[
          { label: CATEGORY_LABELS[project.category] },
          { label: project.title },
        ]}
      />

      <h2 className="section-bar">{project.title}</h2>
      <p className="lede">{project.description}</p>

      {(project.links.demo || project.links.github) && isCompleteProject(slug) && (
        <p className="project-links">
          {project.links.demo && (
            <a href={project.links.demo} target="_blank" rel="noopener noreferrer">
              {project.category === 'coding' ? 'Visit site' : 'Live Demo'}
            </a>
          )}
          {project.links.demo && project.links.github && (
            <span className="footer-sep"> · </span>
          )}
          {project.links.github && (
            <a href={project.links.github} target="_blank" rel="noopener noreferrer">
              Source Code
            </a>
          )}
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
