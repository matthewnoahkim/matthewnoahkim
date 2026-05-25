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
      <h2 className="section-bar">Blog</h2>

      <p className="lede">
        Notes on FEA, metamaterials, JavaScript, and other things I'm learning.
      </p>

      {posts.length > 0 ? (
        <ul className="entry-list">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`}>
                <strong>{post.title}</strong>
              </Link>
              <span className="entry-date"> ({post.date})</span>
              <span className="entry-desc">{post.description}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>No posts yet.</p>
      )}
    </div>
  );
}
