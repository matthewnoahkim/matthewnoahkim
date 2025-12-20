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
      <body style={{ maxWidth: '700px', margin: '0 auto', padding: '20px' }}>
        <header style={{ marginBottom: '40px', borderBottom: '1px solid #ccc', paddingBottom: '20px' }}>
          <h1 style={{ margin: '0 0 10px 0', fontSize: '24px' }}>
            <Link href="/" style={{ color: '#111', textDecoration: 'none' }}>Matthew Kim</Link>
          </h1>
          <nav>
            <Link href="/">Home</Link>
            {' | '}
            <Link href="/projects">Projects</Link>
            {' | '}
            <Link href="/blog">Blog</Link>
            {' | '}
            <Link href="/about">About</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer style={{ marginTop: '60px', paddingTop: '20px', borderTop: '1px solid #ccc', fontSize: '14px', color: '#666' }}>
          <p>© {new Date().getFullYear()} Matthew Kim</p>
          <p>
            <a href="mailto:mattnoahkim@gmail.com">Email</a>
            {' · '}
            <a href="https://github.com/matthewnoahkim" target="_blank" rel="noopener noreferrer">GitHub</a>
            {' · '}
            <a href="https://discord.com/users/1130877958844846190" target="_blank" rel="noopener noreferrer">Discord</a>
          </p>
        </footer>
      </body>
    </html>
  );
}
