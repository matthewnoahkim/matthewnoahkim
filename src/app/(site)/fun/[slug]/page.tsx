import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFunPage, getFunPages } from '@/lib/content';
import { MDXContent } from '@/lib/mdx';
import ProjectBreadcrumbs from '../../projects/ProjectBreadcrumbs';

interface FunPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getFunPages().map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: FunPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getFunPage(slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
  };
}

export default async function FunPage({ params }: FunPageProps) {
  const { slug } = await params;
  const page = getFunPage(slug);

  if (!page) {
    notFound();
  }

  return (
    <article>
      <ProjectBreadcrumbs
        items={[
          { label: 'Fun', href: '/fun' },
          { label: page.title },
        ]}
      />

      <h2 className="section-bar">{page.title}</h2>
      <p className="lede">{page.description}</p>

      <hr />

      <MDXContent source={page.content} />
    </article>
  );
}
