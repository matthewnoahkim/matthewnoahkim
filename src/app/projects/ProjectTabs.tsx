'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Project } from '@/lib/content';

interface ProjectTabsProps {
  codingProjects: Project[];
  origamiProjects: Project[];
}

export default function ProjectTabs({ codingProjects, origamiProjects }: ProjectTabsProps) {
  const [activeTab, setActiveTab] = useState<'coding' | 'origami'>('coding');

  const activeProjects = activeTab === 'coding' ? codingProjects : origamiProjects;

  return (
    <div>
      <div style={{ 
        display: 'flex', 
        gap: '0',
        marginBottom: '25px',
        borderBottom: '1px solid #ccc',
      }}>
        <button
          onClick={() => setActiveTab('coding')}
          style={{
            padding: '8px 16px',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'coding' ? '2px solid #111' : '2px solid transparent',
            cursor: 'pointer',
            fontFamily: 'Georgia, serif',
            fontSize: '15px',
            color: activeTab === 'coding' ? '#111' : '#666',
            marginBottom: '-1px',
          }}
        >
          Coding
        </button>
        <button
          onClick={() => setActiveTab('origami')}
          style={{
            padding: '8px 16px',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'origami' ? '2px solid #111' : '2px solid transparent',
            cursor: 'pointer',
            fontFamily: 'Georgia, serif',
            fontSize: '15px',
            color: activeTab === 'origami' ? '#111' : '#666',
            marginBottom: '-1px',
          }}
        >
          Origami
        </button>
      </div>

      {activeProjects.length > 0 ? (
        <ul style={{ paddingLeft: '20px' }}>
          {activeProjects.map((project) => (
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
        <p style={{ color: '#666', fontStyle: 'italic' }}>No projects yet.</p>
      )}
    </div>
  );
}

