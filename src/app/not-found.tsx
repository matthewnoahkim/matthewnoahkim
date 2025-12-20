import Link from 'next/link';

export default function NotFound() {
  return (
    <div>
      <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Page Not Found</h2>
      <p>The page you're looking for doesn't exist.</p>
      <p><Link href="/">Go back home</Link></p>
    </div>
  );
}
