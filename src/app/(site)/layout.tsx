import Link from 'next/link';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <header className="site-header">
        <h1 className="site-title">
          <Link href="/">Matthew Kim</Link>
        </h1>
        <p className="site-tagline">
          Math · Physics · Engineering · Computer Science · Art
        </p>
      </header>

      <div className="site-body">
        <aside className="site-sidebar">
          <nav className="primary-nav" aria-label="Primary">
            <Link href="/">Home</Link>
            <Link href="/projects">Projects</Link>
            <Link href="/blog">Blog</Link>
            <Link href="/admin">Admin</Link>
          </nav>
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
