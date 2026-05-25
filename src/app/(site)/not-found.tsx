import Link from 'next/link';

export default function NotFound() {
  return (
    <div>
      <h2 className="section-bar">Page Not Found</h2>
      <p>The page you're looking for doesn't exist.</p>
      <p className="more-link">
        <Link href="/">Go back home</Link>
      </p>
    </div>
  );
}
