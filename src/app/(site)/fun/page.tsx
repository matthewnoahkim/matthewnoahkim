import { Metadata } from 'next';
import Link from 'next/link';
import { getFunPages } from '@/lib/content';
import { funPath, sortFunPagesForNav } from '@/lib/project-categories';
import ProjectBreadcrumbs from '../projects/ProjectBreadcrumbs';

export const metadata: Metadata = {
  title: 'Fun',
  description: 'Random fun things.',
};

export default function FunIndexPage() {
  const pages = sortFunPagesForNav(
    getFunPages().map((page) => ({
      slug: page.slug,
      title: page.title,
    }))
  );

  return (
    <div>
      <ProjectBreadcrumbs items={[{ label: 'Fun' }]} />
      <h2 className="section-bar">Fun</h2>
      <p className="lede">Random fun things. Not projects. Not serious. Possibly educational anyway.</p>

      {pages.length > 0 ? (
        <ul className="entry-list">
          {pages.map((page) => (
            <li key={page.slug}>
              <Link href={funPath(page.slug)}>
                <strong>{page.title}</strong>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-note">Nothing fun here yet. Tragic.</p>
      )}
    </div>
  );
}
