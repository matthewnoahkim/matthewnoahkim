import { Metadata } from 'next';
import { getProjects, getAllTags } from '@/lib/content';
import { ProjectsList } from './ProjectsList';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'A collection of projects I\'ve worked on.',
};

export default function ProjectsPage() {
  const projects = getProjects();
  const allTags = getAllTags(projects);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-16">
      <header className="mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
          Projects
        </h1>
        <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-400">
          A collection of projects I&apos;ve worked on. From open source to personal experiments.
        </p>
      </header>

      <ProjectsList projects={projects} allTags={allTags} />
    </div>
  );
}

