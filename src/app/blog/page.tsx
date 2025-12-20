import { Metadata } from 'next';
import Link from 'next/link';
import { getBlogPosts } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Writing about engineering, simulation, and web development.',
};

export default function BlogPage() {
  const posts = getBlogPosts();

  return (
    <div>
      <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Blog</h2>
      
      <p style={{ marginBottom: '30px' }}>
        Notes on FEA, metamaterials, JavaScript, and other things I'm learning.
      </p>

      {posts.length > 0 ? (
        <ul style={{ paddingLeft: '20px' }}>
          {posts.map((post) => (
            <li key={post.slug} style={{ marginBottom: '15px' }}>
              <Link href={`/blog/${post.slug}`}><strong>{post.title}</strong></Link>
              {' '}
              <span style={{ color: '#666', fontSize: '14px' }}>({post.date})</span>
              <br />
              <span style={{ color: '#666' }}>{post.description}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>No posts yet.</p>
      )}
    </div>
  );
}
