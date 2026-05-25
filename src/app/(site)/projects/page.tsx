import { Metadata } from 'next';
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
      <h2 className="section-bar">Projects</h2>

      <p className="lede">A collection of research projects, simulations, and web tools.</p>

      <ProjectTabs codingProjects={codingProjects} origamiProjects={origamiProjects} />
    </div>
  );
}
