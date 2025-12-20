import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Matthew Kim',
    template: '%s | Matthew Kim',
  },
  description: 'Full-stack developer passionate about building great products.',
  keywords: ['developer', 'portfolio', 'blog', 'projects'],
  authors: [{ name: 'Matthew Kim' }],
  creator: 'Matthew Kim',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://matthewkim.dev',
    siteName: 'Matthew Kim',
    title: 'Matthew Kim',
    description: 'Full-stack developer passionate about building great products.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Matthew Kim',
    description: 'Full-stack developer passionate about building great products.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark')
                } else {
                  document.documentElement.classList.remove('dark')
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
