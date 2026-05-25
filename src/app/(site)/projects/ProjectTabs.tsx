'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Project } from '@/lib/content';
import { projectHasTimeline } from '@/lib/project-meta';

interface ProjectTabsProps {
  codingProjects: Project[];
  origamiProjects: Project[];
}

export default function ProjectTabs({ codingProjects, origamiProjects }: ProjectTabsProps) {
  const [activeTab, setActiveTab] = useState<'coding' | 'origami'>('coding');

  const activeProjects = activeTab === 'coding' ? codingProjects : origamiProjects;

  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Project categories">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'coding'}
          className={`tab${activeTab === 'coding' ? ' tab--active' : ''}`}
          onClick={() => setActiveTab('coding')}
        >
          Coding
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'origami'}
          className={`tab${activeTab === 'origami' ? ' tab--active' : ''}`}
          onClick={() => setActiveTab('origami')}
        >
          Origami
        </button>
      </div>

      {activeProjects.length > 0 ? (
        <ul className="entry-list">
          {activeProjects.map((project) => (
            <li key={project.slug}>
              <Link href={`/projects/${project.slug}`}>
                <strong>{project.title}</strong>
              </Link>
              <span className="entry-desc">{project.description}</span>
              {projectHasTimeline(project) && (
                <>
                  <br />
                  <Link href={`/projects/${project.slug}/timeline`}>Timeline →</Link>
                </>
              )}
              {project.tags.length > 0 && (
                <span className="entry-tags">Tags: {project.tags.join(', ')}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-note">No projects yet.</p>
      )}
    </div>
  );
}
