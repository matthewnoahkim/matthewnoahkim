import type { Metadata } from 'next';
// Roboto is self-hosted (bundled from npm) so builds don't depend on fetching Google Fonts.
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Matthew Kim',
    template: '%s | Matthew Kim',
  },
  description: 'Materials Science, Mechanical Engineering, and Computational Engineering projects.',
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
