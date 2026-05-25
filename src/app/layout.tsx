import type { Metadata } from 'next';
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
      <body>{children}</body>
    </html>
  );
}
