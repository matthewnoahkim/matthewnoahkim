import { getFunPages, getProjects } from '@/lib/content';
import SiteLayoutClient from './SiteLayoutClient';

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
    <SiteLayoutClient projects={projects} funPages={funPages}>
      {children}
    </SiteLayoutClient>
  );
}
