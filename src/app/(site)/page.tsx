import Link from 'next/link';
import { getBlogPosts, getFeaturedProjects } from '@/lib/content';

export default function HomePage() {
  const posts = getBlogPosts().slice(0, 3);
  const projects = getFeaturedProjects().slice(0, 3);

  return (
    <div>
      <p className="heading">
        <a href="https://scholar.google.com" target="_blank" rel="noopener noreferrer">
          Google Scholar
        </a>
        <span className="heading-sep"> , </span>
        <a href="https://github.com/matthewnoahkim" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        <span className="heading-sep"> , </span>
        <a
          href="https://www.flickr.com/people/199674925@N06/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Origami Gallery
        </a>
      </p>

      <h2 className="section-bar">Recent Projects</h2>
      <div className="block">
        {projects.length > 0 ? (
          <ul className="entry-list">
            {projects.map((project) => (
              <li key={project.slug}>
                <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                <span className="entry-desc"> — {project.description}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No projects yet.</p>
        )}
        <p className="more-link">
          <Link href="/projects">View all projects →</Link>
        </p>
      </div>

      <h2 className="section-bar">Recent Posts</h2>
      <div className="block">
        {posts.length > 0 ? (
          <ul className="entry-list">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                <span className="entry-date"> ({post.date})</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No posts yet.</p>
        )}
        <p className="more-link">
          <Link href="/blog">View all posts →</Link>
        </p>
      </div>
    </div>
  );
}
