import { Metadata } from 'next';
import { getBlogPosts, getAllTags } from '@/lib/content';
import { BlogList } from './BlogList';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Thoughts on web development, design, and technology.',
};

export default function BlogPage() {
  const posts = getBlogPosts();
  const allTags = getAllTags(posts);

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <header className="mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
          Blog
        </h1>
        <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-400">
          Thoughts on web development, design, and technology.
        </p>
      </header>

      <BlogList posts={posts} allTags={allTags} />
    </div>
  );
}

