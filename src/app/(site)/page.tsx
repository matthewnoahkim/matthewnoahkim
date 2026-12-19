import Image from 'next/image';
import { projects } from './projects';

export default function HomePage() {
  return (
    <>
      <section id="about" className="section about" aria-label="About me">
        <h2 className="section-heading">About</h2>
        <div className="about-body">
          <Image
            className="about-headshot"
            src="/images/headshot-portrait.jpg"
            alt="Matthew Kim"
            width={524}
            height={900}
            sizes="150px"
            priority
          />
          <div className="about-text">
            <p>
              Hi! My name is Matthew and I like to get my hands dirty with materials. Sometimes I’m
              tinkering and testing with physical prototypes and other times I’m modeling them on my
              computer. Throughout my projects, I’ve picked up skills such as Physics-Informed Neural
              Networks and Finite Element Analysis.
            </p>
            <p>
              Besides working on research projects,{' '}
              <a href="https://www.lahscioly.org" target="_blank" rel="noopener noreferrer">
                Science Olympiad
              </a>{' '}
              has been a big part of my life, giving me opportunities
              to build teams. (Boomilever & Thermodynamics are my events this year!)
              I also enjoy tennis, origami, and boba.
            </p>
          </div>
        </div>
      </section>

      <section id="projects" className="section" aria-label="Projects">
        <h2 className="projects-heading">Selected Projects:</h2>
        <ol className="card-list">
          {projects.map((project) => (
            <li key={project.id} id={project.id} className="card">
              <div className="card-hover-bg" aria-hidden="true" />
              <div className="card-body">
                <h3 className="card-title">
                  {project.url ? (
                    <a href={project.url} target="_blank" rel="noopener noreferrer">
                      <span className="card-link-overlay" aria-hidden="true" />
                      {project.title}
                      <span className="arrow" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  ) : (
                    project.title
                  )}
                  {project.badge && <span className="card-badge">{project.badge}</span>}
                </h3>
                <p className="card-description">{project.description}</p>
                <ul className="card-details">
                  {project.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
                {project.links && (
                  <ul className="card-links" aria-label="Related links">
                    {project.links.map((link) => (
                      <li key={link.url}>
                        <a href={link.url} target="_blank" rel="noopener noreferrer">
                          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path d="M12.232 4.232a2.5 2.5 0 013.536 3.536l-1.225 1.224a.75.75 0 001.061 1.06l1.224-1.224a4 4 0 00-5.656-5.656l-3 3a4 4 0 00.225 5.865.75.75 0 00.977-1.138 2.5 2.5 0 01-.142-3.667l3-3z" />
                            <path d="M11.603 7.963a.75.75 0 00-.977 1.138 2.5 2.5 0 01.142 3.667l-3 3a2.5 2.5 0 01-3.536-3.536l1.225-1.224a.75.75 0 00-1.061-1.06l-1.224 1.224a4 4 0 105.656 5.656l3-3a4 4 0 00-.225-5.865z" />
                          </svg>
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {project.image && (
                <div className={project.image.tall ? 'card-image card-image--tall' : 'card-image'}>
                  <Image
                    src={project.image.src}
                    alt={project.image.alt}
                    width={project.image.width}
                    height={project.image.height}
                    sizes="(max-width: 700px) 100vw, 300px"
                  />
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
