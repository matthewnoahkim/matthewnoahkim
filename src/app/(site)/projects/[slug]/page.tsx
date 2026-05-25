import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProject, getProjects } from '@/lib/content';
import { projectHasTimeline } from '@/lib/project-meta';
import { MDXContent } from '@/lib/mdx';

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const projects = getProjects();
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    return {};
  }

  return {
    title: project.title,
    description: project.description,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    notFound();
  }

  return (
    <article>
      <p className="back-link">
        <Link href="/projects">← Back to projects</Link>
      </p>

      <h2 className="section-bar">{project.title}</h2>
      <p className="lede">{project.description}</p>

      {(project.links.demo || project.links.github || projectHasTimeline(project)) && (
      <p className="project-links">
        {project.links.demo && (
          <a href={project.links.demo} target="_blank" rel="noopener noreferrer">
            Live Demo
          </a>
        )}
        {project.links.demo && (project.links.github || projectHasTimeline(project)) && (
          <span className="site-nav-sep"> · </span>
        )}
        {project.links.github && (
          <a href={project.links.github} target="_blank" rel="noopener noreferrer">
            Source Code
          </a>
        )}
        {project.links.github && projectHasTimeline(project) && (
          <span className="site-nav-sep"> · </span>
        )}
        {projectHasTimeline(project) && (
          <Link href={`/projects/${slug}/timeline`}>Timeline</Link>
        )}
      </p>
      )}

      <hr />

      <MDXContent source={project.content} />
    </article>
  );
}
