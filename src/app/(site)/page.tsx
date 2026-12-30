/* eslint-disable @next/next/no-img-element */
import Progression from './Progression';

function LinkIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="M12.232 4.232a2.5 2.5 0 013.536 3.536l-1.225 1.224a.75.75 0 001.061 1.06l1.224-1.224a4 4 0 00-5.656-5.656l-3 3a4 4 0 00.225 5.865.75.75 0 00.977-1.138 2.5 2.5 0 01-.142-3.667l3-3z" />
      <path d="M11.603 7.963a.75.75 0 00-.977 1.138 2.5 2.5 0 01.142 3.667l-3 3a2.5 2.5 0 01-3.536-3.536l1.225-1.224a.75.75 0 00-1.061-1.06l-1.224 1.224a4 4 0 105.656 5.656l3-3a4 4 0 00-.225-5.865z" />
    </svg>
  );
}

const feaiStats = [
  { value: '2,345', label: 'unique users' },
  { value: '1,453', label: 'returning users' },
  { value: '200–600', label: 'daily users' },
  { value: '6,421', label: 'projects created' },
  { value: '32%', label: 'verified college .edu users' },
];

export default function HomePage() {
  return (
    <>
      <Progression />
      <section id="projects" className="section" aria-label="Projects">
        <h2 className="projects-heading">Selected Projects:</h2>
        <ol className="card-list">
          <li id="feai" className="card card--stats">
            <div className="card-body">
              <h3 className="card-title">
                <a href="https://www.feai.app" target="_blank" rel="noopener noreferrer">
                  FEAI.app<span className="arrow" aria-hidden="true">↗</span>
                </a>
                <span className="card-badge">Beta version</span>
              </h3>
              <p className="card-description">
                Developed a browser-based finite element analysis tool that uses machine learning to make engineering design
                simulation quicker and easier.
              </p>
              <dl className="card-stats">
                {feaiStats.map((stat) => (
                  <div key={stat.label}>
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="card-image">
              <img
                src="/images/feai-bracket.png"
                alt="von Mises stress results on an L-bracket in FEAI"
                width={798}
                height={821}
              />
            </div>
            <p className="card-stats-date">As of 12/24/26</p>
          </li>

          <li id="metamaterial-generator" className="card card--links-row">
            <div className="card-body">
              <h3 className="card-title">
                <a
                  href="https://mg.mnk.me/overview.html"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Metamaterial Inverse Design<span className="arrow" aria-hidden="true">↗</span>
                </a>
              </h3>
              <p className="card-description">
                Researched a physics-guided generative design of mechanical metamaterial unit cells.
                Built a conditional diffusion model that creates a periodic cell given a target volume
                fraction and stiffness (or Poisson&apos;s ratio). (UMN CIMS Lab)
              </p>
            </div>
            <ul className="card-links" aria-label="Related links">
              <li>
                <a
                  href="https://github.com/matthewnoahkim/metamaterial-generator"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <LinkIcon />
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://mg.mnk.me/paper.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <LinkIcon />
                  Paper (Regeneron STS)
                </a>
              </li>
              <li>
                <a href="https://qzhe.umn.edu/" target="_blank" rel="noopener noreferrer">
                  <LinkIcon />
                  Dr. He&apos;s Lab
                </a>
              </li>
            </ul>
            <div className="card-image">
              <img
                src="/images/metamaterial-cells-2x2.png"
                alt="Four generated metamaterial unit cells"
                width={528}
                height={526}
              />
            </div>
          </li>

          <li id="origami-strain" className="card">
            <div className="card-body">
              <h3 className="card-title">
                <a
                  href="https://os.mnk.me/overview.html"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Origami Strain<span className="arrow" aria-hidden="true">↗</span>
                </a>
              </h3>
              <p className="card-description">
                Built an origami simulator that measures where, and how much, a crease pattern
                stretches the sheet as it folds. (2nd place, 2026 Synopsys Fair)
              </p>
              <ul className="card-links" aria-label="Related links">
                <li>
                  <a
                    href="https://github.com/matthewnoahkim/origami-strain"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <LinkIcon />
                    GitHub
                  </a>
                </li>
                <li>
                  <a href="/origami-strain-poster.pdf" target="_blank" rel="noopener noreferrer">
                    <LinkIcon />
                    Poster (Synopsys)
                  </a>
                </li>
              </ul>
            </div>
            <div className="card-image">
              <img
                src="/images/origami-strain-crop.png"
                alt="Folded origami sheet with a strain color map around a local deformation"
                width={424}
                height={258}
              />
            </div>
          </li>

          <li id="himcm" className="card">
            <div className="card-body">
              <h3 className="card-title">Modeling the Best City to Live In</h3>
              <p className="card-description">
                Developed a multi-criteria decision model ranking 387 U.S. metropolitan areas across 19 livability metrics. Evaluated 1 million student profiles and conducted sensitivity analyses across 10 model variants to assess ranking robustness. (Team project)
              </p>
              <ul className="card-links" aria-label="Related links">
                <li>
                  <a href="/himcm-paper.pdf" target="_blank" rel="noopener noreferrer">
                    <LinkIcon />
                    Paper (HiMCM)
                  </a>
                </li>
              </ul>
            </div>
          </li>
        </ol>
      </section>
    </>
  );
}
