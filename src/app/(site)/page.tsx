const projects = [
  { title: 'FEAI', url: 'https://feai.app' },
  {
    title: 'Metamaterial Generator',
    url: 'https://matthewnoahkim.github.io/metamaterial-generator/index.html',
  },
  {
    title: 'Origami Strain',
    url: 'https://matthewnoahkim.github.io/origami-strain/index.html',
  },
];

export default function HomePage() {
  return (
    <div>
      <p className="page-intro">
        Greetings! My name is Matthew. This is where I keep all of my fun or interesting
        projects. This page is rendered with Next.js and written in TypeScript.
      </p>

      <h2 className="section-bar">Projects</h2>
      <ul className="project-list">
        {projects.map((project) => (
          <li key={project.url}>
            <a href={project.url} target="_blank" rel="noopener noreferrer">
              {project.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
