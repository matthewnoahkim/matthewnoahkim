import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Matthew Kim',
    template: '%s | Matthew Kim',
  },
  description: 'Mechanical engineer specializing in FEA, metamaterials, and web development.',
  keywords: ['mechanical engineer', 'FEA', 'finite element analysis', 'metamaterials', 'web development'],
  authors: [{ name: 'Matthew Kim' }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="site">
          <header>
            <h1 className="site-title">
              <Link href="/">Matthew Kim</Link>
            </h1>
            <div className="tagline-box">
              High School Student
              <span className="tagline-sep">•</span>
              Science Olympiad
              <span className="tagline-sep">•</span>
              FEA
              <span className="tagline-sep">•</span>
              Metamaterials
              <span className="tagline-sep">•</span>
              Web Development
              <br />
              <Link href="/">Home</Link>
              <span className="tagline-sep">•</span>
              <Link href="/projects">Projects</Link>
              <span className="tagline-sep">•</span>
              <Link href="/blog">Blog</Link>
              <span className="tagline-sep">•</span>
              <Link href="/about">About</Link>
            </div>
          </header>
          <main>{children}</main>
          <footer className="site-footer">
            <p>
              Last updated {new Date().getFullYear()} by{' '}
              <Link href="/">Matthew Kim</Link>.
            </p>
            <p>
              <a href="mailto:mattnoahkim@gmail.com">Email</a>
              <span className="footer-sep">·</span>
              <a href="https://github.com/matthewnoahkim" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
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
      </body>
    </html>
  );
}
