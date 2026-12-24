import Image from 'next/image';
import Link from 'next/link';
import SidebarPin from './SidebarPin';

const focusPoints = [
  'AI for material discovery & mechanical analysis',
  'Building tools that help engineering design',
];

const contactLinks = [
  { label: 'Email', href: 'mailto:hi@mnk.me', external: false },
  { label: 'Discord', href: 'https://discord.com/users/1130877958844846190', external: true },
  { label: 'Resume', href: '/resume.pdf', external: true },
  { label: 'GitHub', href: 'https://github.com/matthewnoahkim', external: true },
];

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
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
                  <span>Computational Engineering</span>
                </p>
              </div>
            </div>
            <h2 className="sidebar-points-title">Interests:</h2>
            <ul className="sidebar-points">
              {focusPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <div className="sidebar-bio">
              <p>
                Hi! My name is Matthew. I love experimenting with materials. Sometimes I'm experimenting with physical prototypes. Other times, I'm modeling their behavior computationally using physics-informed neural networks, finite element analysis, and more.
              </p>
              <p>
                Besides working on research projects,{' '}
                <a href="https://www.lahscioly.org" target="_blank" rel="noopener noreferrer">
                  Science Olympiad
                </a>{' '}
                has been a big part of my life, giving me opportunities to build teams and explore the corners of STEM. (Boomilever and Thermodynamics are my events this year!) I also enjoy playing tennis, folding origami, and boba.
              </p>
            </div>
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
          </div>
        </header>
        <SidebarPin />

        <div className="content">
          <main>{children}</main>
        </div>
      </div>
    </div>
  );
}
