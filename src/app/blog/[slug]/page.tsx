import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getBlogPost, getBlogPosts } from '@/lib/content';
import { MDXContent } from '@/lib/mdx';

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = getBlogPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  
  if (!post) {
    return {};
  }

  return {
    title: post.title,
    description: post.description,
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <div>
      <p style={{ marginBottom: '20px' }}>
        <Link href="/blog">← Back to blog</Link>
      </p>

      <h2 style={{ fontSize: '20px', marginBottom: '5px' }}>{post.title}</h2>
      <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>
        {post.date} · {post.readingTime}
      </p>

      <hr />

      <MDXContent source={post.content} />
    </div>
  );
}
