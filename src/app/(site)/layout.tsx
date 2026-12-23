import Image from 'next/image';
import Link from 'next/link';
import SectionNav from './SectionNav';
import Spotlight from './Spotlight';
import { projects } from './projects';

const navItems = projects.map((p) => ({ id: p.id, label: p.title }));

const focusPoints = [
  'AI for material discovery & mechanical analysis',
  'Building tools that help engineering design',
];

const contactLinks = [
  { label: 'Email', href: 'mailto:hi@mnk.me', external: false },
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
            <div className="sidebar-intro">
              <Image
                className="sidebar-headshot"
                src="/images/headshot-portrait.jpg"
                alt="Matthew Kim"
                width={524}
                height={900}
                sizes="130px"
                priority
              />
              <div className="sidebar-intro-text">
                <h1 className="sidebar-name">
                  <Link href="/">Matthew Kim</Link>
                </h1>
                <p className="sidebar-tagline">
                  <span>Materials Science</span>
                  <span>Mechanical Engineering</span>
                  <span>Scientific Computing</span>
                </p>
              </div>
            </div>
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
