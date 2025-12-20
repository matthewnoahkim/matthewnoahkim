import Link from 'next/link';
import { Card } from '@/components/Card';
import { GitHubIcon, LinkedInIcon, MailIcon } from '@/components/Icons';
import { getBlogPosts, getFeaturedProjects } from '@/lib/content';

export default function HomePage() {
  const posts = getBlogPosts().slice(0, 3);
  const projects = getFeaturedProjects().slice(0, 3);

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 sm:py-24">
      {/* Hero */}
      <section className="mb-16">
        <h1 className="text-4xl sm:text-5xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
          Matthew Kim
        </h1>
        <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-400 max-w-xl">
          Full-stack developer passionate about building great products. 
          I write about web development, design, and technology.
        </p>
        <div className="mt-6 flex items-center gap-4">
          <Link
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
            aria-label="GitHub"
          >
            <GitHubIcon className="h-5 w-5" />
          </Link>
          <Link
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
            aria-label="LinkedIn"
          >
            <LinkedInIcon className="h-5 w-5" />
          </Link>
          <Link
            href="mailto:hello@example.com"
            className="text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
            aria-label="Email"
          >
            <MailIcon className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="mb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            Featured Projects
          </h2>
          <Link
            href="/projects"
            className="text-sm text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
          >
            View all →
          </Link>
        </div>
        <div className="grid gap-4">
          {projects.length > 0 ? (
            projects.map((project) => (
              <Card
                key={project.slug}
                href={`/projects/${project.slug}`}
                title={project.title}
                description={project.description}
                tags={project.tags}
              />
            ))
          ) : (
            <p className="text-neutral-500 dark:text-neutral-400">
              No projects yet. Check back soon!
            </p>
          )}
        </div>
      </section>

      {/* Latest Posts */}
      <section className="mb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            Latest Posts
          </h2>
          <Link
            href="/blog"
            className="text-sm text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
          >
            Read all →
          </Link>
        </div>
        <div className="grid gap-4">
          {posts.length > 0 ? (
            posts.map((post) => (
              <Card
                key={post.slug}
                href={`/blog/${post.slug}`}
                title={post.title}
                description={post.description}
                tags={post.tags}
                meta={`${post.date} · ${post.readingTime}`}
              />
            ))
          ) : (
            <p className="text-neutral-500 dark:text-neutral-400">
              No posts yet. Check back soon!
            </p>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="flex flex-wrap gap-4">
        <Link
          href="/projects"
          className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 transition-colors"
        >
          View Projects
        </Link>
        <Link
          href="/blog"
          className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          Read Blog
        </Link>
      </section>
    </div>
  );
}
