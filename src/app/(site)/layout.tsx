import Image from 'next/image';
import Link from 'next/link';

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
        <header className="site-header">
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

          <div className="header-about">
            <p>
              Hi! My name is Matthew. I love experimenting with materials. Sometimes I&apos;m playing with physical prototypes. Other times, I&apos;m modeling their behavior computationally. These experiments have led me to fold origami, develop a strain solver, build a metamaterial generator using machine learning, and create a finite element analysis platform.
            </p>
            <p>
              If someone asked me today, “What do you want to do next?” several of my answers would probably come down to inventing new materials. What materials? I’m not sure yet. But I want to explore what’s possible by designing materials at a microscopic scale and build systems that combine AI, physics-based simulations, and physical experiments to discover and improve new designs.
            </p>
            <p>
              Beyond research, Science Olympiad has been a big part of my life. It’s given me opportunities to build teams, explore different corners of STEM, and connect with the larger SciOly community. What I like the most is working with friends and helping each other. (Boomilever and Thermodynamics are my events this year!) I also enjoy playing tennis and going out for boba tea.
            </p>
          </div>
        </header>

        <main className="content">{children}</main>

        <footer id="contact" className="site-footer">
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
        </footer>
      </div>
    </div>
  );
}
