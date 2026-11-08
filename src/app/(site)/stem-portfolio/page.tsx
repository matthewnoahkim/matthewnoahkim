import type { Metadata } from 'next';

// Hidden page: not linked from the site, excluded from the sitemap, and noindexed.
export const metadata: Metadata = {
  title: 'STEM Portfolio',
  robots: { index: false, follow: false },
};

const base = '/stem-portfolio';

const documents = [
  { title: 'STEM Portfolio, Part 1', file: 'portfolio-part-1.pdf' },
  { title: 'STEM Portfolio, Part 2', file: 'portfolio-part-2.pdf' },
  { title: 'Notes: FEAI and FEM (Coursera)', file: 'notes-feai-fem-coursera.pdf' },
];

const demos = [
  { title: 'FEAI', file: 'demo-feai.mp4' },
];

const liveDemos = [
  { title: 'Metamaterial Generator', url: 'https://metamaterial-generator.vercel.app' },
  { title: 'Origami Strain', url: 'https://origamistrain.vercel.app' },
];

export default function StemPortfolioPage() {
  return (
    <div>
      <h2 className="section-bar">STEM Portfolio</h2>

      <h3 className="stem-subhead">Documents</h3>
      <ul>
        {documents.map((doc) => (
          <li key={doc.file}>
            <a href={`${base}/${doc.file}`} target="_blank" rel="noopener noreferrer">
              {doc.title}
            </a>{' '}
            (PDF)
          </li>
        ))}
      </ul>

      <h3 className="stem-subhead">Demos</h3>
      <ul>
        {liveDemos.map((demo) => (
          <li key={demo.url}>
            <a href={demo.url} target="_blank" rel="noopener noreferrer">
              {demo.title}
            </a>{' '}
            (live demo)
          </li>
        ))}
        {demos.map((demo) => (
          <li key={demo.file}>
            <figure className="stem-demo">
              <figcaption>{demo.title} (demo video)</figcaption>
              <video controls preload="metadata" playsInline src={`${base}/${demo.file}`}>
                <a href={`${base}/${demo.file}`}>Download the {demo.title} demo</a>
              </video>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
