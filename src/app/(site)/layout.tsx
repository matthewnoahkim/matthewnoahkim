import Link from 'next/link';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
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
  );
}
