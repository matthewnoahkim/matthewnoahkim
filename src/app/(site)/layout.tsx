import Link from 'next/link';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <header>
        <h1 className="site-title">
          <Link href="/">Matthew Kim</Link>
        </h1>
        <div className="tagline-box">
          Math
          <span className="tagline-sep">•</span>
          Physics
          <span className="tagline-sep">•</span>
          Engineering
          <span className="tagline-sep">•</span>
          Computer Science
          <span className="tagline-sep">•</span>
          Art
          <br />
          <Link href="/">Home</Link>
          <span className="tagline-sep">•</span>
          <Link href="/projects">Projects</Link>
          <span className="tagline-sep">•</span>
          <Link href="/blog">Blog</Link>
          <span className="tagline-sep">•</span>
          <Link href="/admin">Admin</Link>
        </div>
      </header>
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
  );
}
