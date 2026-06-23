import Link from 'next/link';
import { getFunPages, getProjects } from '@/lib/content';
import SiteSidebarNav from './SiteSidebarNav';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const projects = getProjects().map((p) => ({
    slug: p.slug,
    title: p.title,
    category: p.category,
  }));

  const funPages = getFunPages().map((page) => ({
    slug: page.slug,
    title: page.title,
  }));

  return (
    <div className="site">
      <header className="site-header">
        <h1 className="site-title">
          <Link href="/">Matthew Kim</Link>
        </h1>
      </header>

      <div className="site-body">
        <aside className="site-sidebar">
          <SiteSidebarNav projects={projects} funPages={funPages} />
        </aside>

        <div className="site-main">
          <main>{children}</main>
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
        </div>
      </div>
    </div>
  );
}
