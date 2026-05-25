import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProject, getProjects } from '@/lib/content';
import { getGithubRepoForProject, projectHasTimeline } from '@/lib/project-meta';
import { getProjectTimeline } from '@/lib/timeline';
import { MDXContent } from '@/lib/mdx';

export const revalidate = 300;

interface TimelinePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const projects = getProjects().filter(projectHasTimeline);
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: TimelinePageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: `${project.title} Timeline`,
    description: `Development timeline and updates for ${project.title}.`,
  };
}

export default async function ProjectTimelinePage({ params }: TimelinePageProps) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project || !projectHasTimeline(project)) {
    notFound();
  }

  const { entries, repo } = await getProjectTimeline(slug);
  const githubUrl = project.links.github;

  return (
    <article>
      <p className="back-link">
        <Link href={`/projects/${slug}`}>← Back to {project.title}</Link>
      </p>

      <h2 className="section-bar">{project.title} — Timeline</h2>
      <p className="lede">
        Code updates from{' '}
        {githubUrl ? (
          <a href={githubUrl} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        ) : (
          'GitHub'
        )}
        {repo ? ` (${repo})` : ''}, plus notes on what changed.
      </p>

      {entries.length === 0 ? (
        <p className="empty-note">No timeline entries yet. Pushes to the repository will appear here.</p>
      ) : (
        <ol className="timeline-list">
          {entries.map((entry) => (
            <li key={entry.id} className="timeline-item">
              <p className="timeline-date">
                {entry.date}
                {entry.source === 'github' && (
                  <span className="timeline-badge"> code push</span>
                )}
              </p>
              <h3 className="subheading" style={{ marginTop: '0.25em' }}>
                {entry.commitUrl ? (
                  <a href={entry.commitUrl} target="_blank" rel="noopener noreferrer">
                    {entry.title}
                  </a>
                ) : (
                  entry.title
                )}
              </h3>
              {entry.description && (
                <p className="timeline-desc">{entry.description}</p>
              )}
              {entry.content && <MDXContent source={entry.content} />}
              {entry.source === 'github' && !entry.content && (
                <p className="timeline-note">
                  <em>
                    Synced from GitHub — add a write-up in{' '}
                    <Link href="/admin">Admin</Link> to describe this update.
                  </em>
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}
