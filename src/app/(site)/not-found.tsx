import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="section">
      <h2 className="not-found-title">Page Not Found</h2>
      <p>The page you&apos;re looking for doesn&apos;t exist.</p>
      <p className="more-link">
        <Link href="/">Go back home</Link>
      </p>
    </section>
  );
}
