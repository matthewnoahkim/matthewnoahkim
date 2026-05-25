import { Metadata } from 'next';
import Link from 'next/link';
import { getProjects } from '@/lib/content';
import ProjectTabs from './ProjectTabs';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Engineering projects and web tools.',
};

export default function ProjectsPage() {
  const projects = getProjects();
  const codingProjects = projects.filter((p) => p.category === 'coding');
  const origamiProjects = projects.filter((p) => p.category === 'origami');

  return (
    <div>
      <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Projects</h2>
      
      <p style={{ marginBottom: '30px' }}>
        A collection of research projects, simulations, and web tools.
      </p>

      <ProjectTabs codingProjects={codingProjects} origamiProjects={origamiProjects} />
    </div>
  );
}
