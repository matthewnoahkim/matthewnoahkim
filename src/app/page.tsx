import Link from 'next/link';
import { getBlogPosts, getFeaturedProjects } from '@/lib/content';

export default function HomePage() {
  const posts = getBlogPosts().slice(0, 3);
  const projects = getFeaturedProjects().slice(0, 3);

  return (
    <div>
      <section style={{ marginBottom: '40px' }}>
        <p>
          Hi, I'm Matthew — a mechanical engineer based in the Bay Area. I specialize in 
          <strong> Finite Element Analysis</strong>, <strong>Reconfigurable Metamaterials</strong>, 
          and <strong>JavaScript Web Development</strong>.
        </p>
        <p>
          I'm interested in the intersection of computational mechanics and programmable matter.
          On the side, I build web tools and write about engineering.
        </p>
      </section>

      <section style={{ marginBottom: '40px' }}>
        <h2 style={{ fontSize: '18px', marginBottom: '15px' }}>Recent Projects</h2>
        {projects.length > 0 ? (
          <ul style={{ paddingLeft: '20px' }}>
            {projects.map((project) => (
              <li key={project.slug} style={{ marginBottom: '8px' }}>
                <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                {' — '}
                <span style={{ color: '#666' }}>{project.description}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No projects yet.</p>
        )}
        <p><Link href="/projects">View all projects →</Link></p>
      </section>

      <section style={{ marginBottom: '40px' }}>
        <h2 style={{ fontSize: '18px', marginBottom: '15px' }}>Recent Posts</h2>
        {posts.length > 0 ? (
          <ul style={{ paddingLeft: '20px' }}>
            {posts.map((post) => (
              <li key={post.slug} style={{ marginBottom: '8px' }}>
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                {' '}
                <span style={{ color: '#666', fontSize: '14px' }}>({post.date})</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No posts yet.</p>
        )}
        <p><Link href="/blog">View all posts →</Link></p>
      </section>
    </div>
  );
}
