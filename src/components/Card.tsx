import Link from 'next/link';
import { Tag } from './Tag';

interface CardProps {
  href: string;
  title: string;
  description: string;
  tags?: string[];
  meta?: string;
  className?: string;
}

export function Card({ href, title, description, tags, meta, className = '' }: CardProps) {
  return (
    <Link
      href={href}
      className={`group block p-5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300 dark:hover:border-neutral-700 hover:shadow-sm transition-all ${className}`}
    >
      <article>
        {meta && (
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-2">
            {meta}
          </p>
        )}
        <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors">
          {title}
        </h3>
        <p className="mt-2 text-neutral-600 dark:text-neutral-400 line-clamp-2">
          {description}
        </p>
        {tags && tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Tag key={tag} name={tag} />
            ))}
          </div>
        )}
      </article>
    </Link>
  );
}

