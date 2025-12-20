'use client';

import { useState } from 'react';
import { Card } from '@/components/Card';
import { Tag } from '@/components/Tag';
import type { Project } from '@/lib/content';

interface ProjectsListProps {
  projects: Project[];
  allTags: string[];
}

export function ProjectsList({ projects, allTags }: ProjectsListProps) {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const filteredProjects = selectedTag
    ? projects.filter((project) => project.tags.includes(selectedTag))
    : projects;

  return (
    <>
      {/* Tag Filter */}
      {allTags.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <Tag
            name="All"
            active={selectedTag === null}
            onClick={() => setSelectedTag(null)}
          />
          {allTags.map((tag) => (
            <Tag
              key={tag}
              name={tag}
              active={selectedTag === tag}
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
            />
          ))}
        </div>
      )}

      {/* Projects Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        {filteredProjects.length > 0 ? (
          filteredProjects.map((project) => (
            <Card
              key={project.slug}
              href={`/projects/${project.slug}`}
              title={project.title}
              description={project.description}
              tags={project.tags}
            />
          ))
        ) : (
          <p className="text-neutral-500 dark:text-neutral-400 col-span-2">
            No projects found.
          </p>
        )}
      </div>
    </>
  );
}

