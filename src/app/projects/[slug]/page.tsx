import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProject, getProjects } from '@/lib/content';
import { MDXContent } from '@/lib/mdx';
import { BackLink } from '@/components/BackLink';
import { Tag } from '@/components/Tag';
import { GitHubIcon, ExternalLinkIcon } from '@/components/Icons';

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const projects = getProjects();
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  
  if (!project) {
    return {};
  }

  return {
    title: project.title,
    description: project.description,
    openGraph: {
      title: project.title,
      description: project.description,
      type: 'article',
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <BackLink href="/projects" label="Back to projects" />

      <header className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
          {project.title}
        </h1>
        <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-400">
          {project.description}
        </p>

        {project.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <Tag key={tag} name={tag} />
            ))}
          </div>
        )}

        {(project.links.github || project.links.demo) && (
          <div className="mt-6 flex flex-wrap gap-4">
            {project.links.github && (
              <Link
                href={project.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
              >
                <GitHubIcon className="h-4 w-4" />
                View Source
              </Link>
            )}
            {project.links.demo && (
              <Link
                href={project.links.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
              >
                <ExternalLinkIcon className="h-4 w-4" />
                Live Demo
              </Link>
            )}
          </div>
        )}
      </header>

      <hr className="my-8 border-neutral-200 dark:border-neutral-800" />

      <article>
        <MDXContent source={project.content} />
      </article>
    </div>
  );
}

