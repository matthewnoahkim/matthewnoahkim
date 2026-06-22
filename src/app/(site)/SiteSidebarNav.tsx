'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CATEGORY_LABELS,
  ORIGAMI_GALLERY_URL,
  PROJECT_CATEGORIES,
  projectPath,
  sortProjectsForNav,
  type ProjectNavItem,
} from '@/lib/project-categories';

interface SiteSidebarNavProps {
  projects: ProjectNavItem[];
}

function linkClass(isActive: boolean, extra = ''): string {
  return [extra, isActive ? 'nav-link--active' : ''].filter(Boolean).join(' ');
}

export default function SiteSidebarNav({ projects }: SiteSidebarNavProps) {
  const pathname = usePathname();
  const isProjectsSection = pathname.startsWith('/projects');

  return (
    <nav className="primary-nav" aria-label="Primary">
      <Link href="/" className={linkClass(pathname === '/')}>
        Home
      </Link>

      <div
        className={`nav-outline${isProjectsSection ? ' nav-outline--open' : ''}`}
      >
        <span className="nav-outline-root">Projects</span>

        <ul className="nav-outline-tree" aria-label="Project categories">
          {PROJECT_CATEGORIES.map((category) => {
            const isCategorySection =
              category !== 'origami' &&
              sortProjectsForNav(projects, category).some(
                (project) => pathname === projectPath(project)
              );

            return (
              <li key={category} className="nav-outline-branch">
                <span
                  className={`nav-outline-heading${isCategorySection ? ' nav-outline-heading--active' : ''}`}
                >
                  {CATEGORY_LABELS[category]}
                </span>

                <ul className="nav-outline-tree nav-outline-tree--nested">
                  {category === 'origami' ? (
                    <li>
                      <a
                        href={ORIGAMI_GALLERY_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="nav-outline-leaf nav-outline-leaf--external"
                      >
                        Flickr albums ↗
                      </a>
                    </li>
                  ) : (
                    sortProjectsForNav(projects, category).map((project) => {
                      const href = projectPath(project);
                      const isActive = pathname === href;

                      return (
                        <li key={project.slug}>
                          <Link
                            href={href}
                            className={linkClass(isActive, 'nav-outline-leaf')}
                          >
                            {project.title}
                          </Link>
                        </li>
                      );
                    })
                  )}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>

      <Link href="/blog" className={linkClass(pathname === '/blog' || pathname.startsWith('/blog/'))}>
        Blog
      </Link>
      <Link href="/admin" className={linkClass(pathname === '/admin')}>
        Admin
      </Link>
    </nav>
  );
}
