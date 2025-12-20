import { Metadata } from 'next';
import Link from 'next/link';
import { GitHubIcon, LinkedInIcon, MailIcon } from '@/components/Icons';

export const metadata: Metadata = {
  title: 'About',
  description: 'Learn more about me and what I do.',
};

const skills = [
  'TypeScript',
  'React',
  'Next.js',
  'Node.js',
  'Python',
  'PostgreSQL',
  'Tailwind CSS',
  'GraphQL',
  'Docker',
  'AWS',
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <header className="mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
          About
        </h1>
      </header>

      {/* Bio */}
      <section className="mb-12">
        <div className="prose dark:prose-invert max-w-none">
          <p className="text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Hi! I&apos;m Matthew, a full-stack developer based in San Francisco. 
            I&apos;m passionate about building products that make a difference and 
            solving complex problems with elegant solutions.
          </p>
          <p className="text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed mt-4">
            Currently, I&apos;m focused on web development with React and Next.js, 
            but I enjoy exploring new technologies and frameworks. When I&apos;m 
            not coding, you&apos;ll find me reading, hiking, or experimenting with 
            new recipes in the kitchen.
          </p>
        </div>
      </section>

      {/* Now Section */}
      <section className="mb-12">
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
          What I&apos;m doing now
        </h2>
        <ul className="space-y-2 text-neutral-600 dark:text-neutral-400">
          <li className="flex items-start">
            <span className="mr-2">→</span>
            Building side projects and open source tools
          </li>
          <li className="flex items-start">
            <span className="mr-2">→</span>
            Learning about AI and machine learning
          </li>
          <li className="flex items-start">
            <span className="mr-2">→</span>
            Writing about web development on this blog
          </li>
        </ul>
      </section>

      {/* Skills */}
      <section className="mb-12">
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
          Skills & Technologies
        </h2>
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              key={skill}
              className="px-3 py-1.5 text-sm bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 rounded-md"
            >
              {skill}
            </span>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section>
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
          Get in touch
        </h2>
        <p className="text-neutral-600 dark:text-neutral-400 mb-4">
          I&apos;m always open to interesting conversations and opportunities. 
          Feel free to reach out!
        </p>
        <div className="flex items-center gap-4">
          <Link
            href="mailto:hello@example.com"
            className="inline-flex items-center gap-2 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
          >
            <MailIcon className="h-5 w-5" />
            Email
          </Link>
          <Link
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
          >
            <GitHubIcon className="h-5 w-5" />
            GitHub
          </Link>
          <Link
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
          >
            <LinkedInIcon className="h-5 w-5" />
            LinkedIn
          </Link>
        </div>
      </section>
    </div>
  );
}

