'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import SiteSidebarNav from './SiteSidebarNav';
import { ImmersiveNavContext } from './ImmersiveNavContext';
import type { FunNavItem, ProjectNavItem } from '@/lib/project-categories';

const SIDEBAR_COLLAPSED_PATHS = new Set(['/fun/impossible-bridge-simulator']);

interface SiteLayoutClientProps {
  projects: ProjectNavItem[];
  funPages: FunNavItem[];
  children: React.ReactNode;
}

export default function SiteLayoutClient({ projects, funPages, children }: SiteLayoutClientProps) {
  const pathname = usePathname();
  const collapsible = SIDEBAR_COLLAPSED_PATHS.has(pathname);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    setSidebarOpen(!collapsible);
  }, [collapsible, pathname]);

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((open) => !open);
  }, []);

  const immersiveNav = useMemo(
    () =>
      collapsible
        ? { collapsible: true, sidebarOpen, toggleSidebar }
        : null,
    [collapsible, sidebarOpen, toggleSidebar]
  );

  return (
    <ImmersiveNavContext.Provider value={immersiveNav}>
      <div className={`site${collapsible ? ' site--immersive' : ''}`}>
        {!collapsible && (
          <header className="site-header">
            <h1 className="site-title">
              <Link href="/">Matthew Kim</Link>
            </h1>
            <a
              className="site-resume-button"
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              Resume
            </a>
          </header>
        )}

        <div
          className={`site-body${collapsible && !sidebarOpen ? ' site-body--sidebar-closed' : ''}${collapsible ? ' site-body--immersive' : ''}`}
        >
          {sidebarOpen && (
            <aside className="site-sidebar">
              <SiteSidebarNav projects={projects} funPages={funPages} />
            </aside>
          )}

          <div className="site-main">
            <main>{children}</main>
            {!collapsible && (
              <footer className="site-footer">
                <p>
                  Last updated {new Date().getFullYear()} by <Link href="/">Matthew Kim</Link>.
                </p>
                <p>
                  <a href="mailto:mattnoahkim@gmail.com">Email</a>
                  <span className="footer-sep">·</span>
                  <a
                    href="https://discord.com/users/1130877958844846190"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Discord
                  </a>
                </p>
              </footer>
            )}
          </div>
        </div>
      </div>
    </ImmersiveNavContext.Provider>
  );
}
