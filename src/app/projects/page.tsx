import { Metadata } from 'next';
import Link from 'next/link';
import { getProjects } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Engineering projects and web tools.',
};

export default function ProjectsPage() {
  const projects = getProjects();

  return (
    <div>
      <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Projects</h2>
      
      <p style={{ marginBottom: '30px' }}>
        A collection of research projects, simulations, and web tools.
      </p>

      {projects.length > 0 ? (
        <ul style={{ paddingLeft: '20px' }}>
          {projects.map((project) => (
            <li key={project.slug} style={{ marginBottom: '15px' }}>
              <Link href={`/projects/${project.slug}`}><strong>{project.title}</strong></Link>
              <br />
              <span style={{ color: '#666' }}>{project.description}</span>
              {project.tags.length > 0 && (
                <br />
              )}
              {project.tags.length > 0 && (
                <span style={{ fontSize: '13px', color: '#888' }}>
                  Tags: {project.tags.join(', ')}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p>No projects yet.</p>
      )}
    </div>
  );
}
