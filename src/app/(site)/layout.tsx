import Link from 'next/link';
import SectionNav from './SectionNav';
import Spotlight from './Spotlight';
import { projects } from './projects';

const navItems = projects.map((p) => ({ id: p.id, label: p.title }));

const focusPoints = [
  'AI for material discovery & mechanical simulation',
  'Building tools that make engineering design more accessible',
];

const contactLinks = [
  { label: 'Email', href: 'mailto:mattnoahkim@gmail.com', external: false },
  { label: 'Discord', href: 'https://discord.com/users/1130877958844846190', external: true },
  { label: 'Resume', href: '/resume.pdf', external: true },
];

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <Spotlight />

      <div className="site-inner">
        <header className="sidebar">
          <div>
            <h1 className="sidebar-name">
              <Link href="/">Matthew Kim</Link>
            </h1>
            <p className="sidebar-tagline">
              Materials Science / Mechanical Engineering / Scientific Computing</p>
            <h2 className="sidebar-points-title">Interests:</h2>
            <ul className="sidebar-points">
              {focusPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <SectionNav sections={navItems} />
          </div>

          <div id="contact" className="sidebar-footer">
            <ul className="footer-links">
              {contactLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {link.label}
                    <span className="arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="footer-note">© {new Date().getFullYear()} Matthew Kim</p>
          </div>
        </header>

        <div className="content">
          <main>{children}</main>
        </div>
      </div>
    </div>
  );
}
