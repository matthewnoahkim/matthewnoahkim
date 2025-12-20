import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getBlogPost, getBlogPosts } from '@/lib/content';
import { MDXContent } from '@/lib/mdx';
import { BackLink } from '@/components/BackLink';
import { Tag } from '@/components/Tag';

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = getBlogPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  
  if (!post) {
    return {};
  }

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <BackLink href="/blog" label="Back to blog" />

      <header className="mb-8">
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-2">
          {post.date} · {post.readingTime}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
          {post.title}
        </h1>
        <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-400">
          {post.description}
        </p>

        {post.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Tag key={tag} name={tag} />
            ))}
          </div>
        )}
      </header>

      <hr className="my-8 border-neutral-200 dark:border-neutral-800" />

      <article>
        <MDXContent source={post.content} />
      </article>
    </div>
  );
}

