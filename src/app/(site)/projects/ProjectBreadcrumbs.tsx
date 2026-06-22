import Link from 'next/link';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface ProjectBreadcrumbsProps {
  items: BreadcrumbItem[];
}

export default function ProjectBreadcrumbs({ items }: ProjectBreadcrumbsProps) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol className="breadcrumbs-list">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="breadcrumbs-item">
            {index > 0 && <span className="breadcrumbs-sep" aria-hidden="true">›</span>}
            {item.href ? (
              <Link href={item.href}>{item.label}</Link>
            ) : (
              <span className="breadcrumbs-current">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
