/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Image from 'next/image';

export const metadata: Metadata = {
  title: 'Origami',
  description: 'Origami folds by Matthew Kim.',
};

type Fold = {
  title: string;
  year: number;
  caption: string;
  /** Crease pattern, redrawn as a vector (red = mountain, blue = valley) */
  creasePattern?: { src: string; alt: string };
  /** Step-by-step diagrams: a PDF, shown as a preview of its first page */
  diagrams?: { pdf: string; preview: string; width: number; height: number; label: string };
  photo: { src: string; alt: string; width: number; height: number };
};

const folds: Fold[] = [
  {
    title: 'Ancient Dragon',
    year: 2025,
    caption: 'Designed by Satoshi Kamiya',
    photo: {
      src: '/images/origami/ancient-dragon-folded.png',
      alt: 'Folded purple paper dragon with spread wings, a long tail and a spiked head',
      width: 1629,
      height: 915,
    },
  },
  {
    title: 'Sea Lion',
    year: 2025,
    caption: 'My design, diagrammed in the East Bay Origami Convention 2025 book',
    diagrams: {
      pdf: '/sea-lion-diagrams.pdf',
      preview: '/images/origami/sea-lion-diagrams-p1.png',
      width: 1105,
      height: 1430,
      label: 'Diagrams (PDF, 5 pages)',
    },
    photo: {
      src: '/images/origami/sea-lion-folded.png',
      alt: 'Folded tan paper sea lion sitting upright on a dark surface',
      width: 1277,
      height: 1142,
    },
  },
  {
    title: 'Ant',
    year: 2024,
    caption: '32x32 grid',
    creasePattern: {
      src: '/images/origami/ant-cp.svg',
      alt: 'Box-pleated crease pattern for the ant on a 32 by 32 grid',
    },
    photo: {
      src: '/images/origami/ant-folded.png',
      alt: 'Folded black paper ant on a wooden table',
      width: 1265,
      height: 1265,
    },
  },
  {
    title: 'Stick Figure',
    year: 2023,
    caption: '30 degree references',
    creasePattern: {
      src: '/images/origami/stick-figure-cp.svg',
      alt: 'Crease pattern for the stick figure: red mountain and blue valley folds radiating from the bottom corners',
    },
    photo: {
      src: '/images/origami/stick-figure-folded.png',
      alt: 'Folded blue paper stick figure with arms out and legs apart',
      width: 1262,
      height: 1262,
    },
  },
];

export default function OrigamiPage() {
  return (
    <div className="origami-page">
      <header className="origami-header">
        <h1 className="origami-title">Origami</h1>
        <p>
          Folding origami is where a lot of my engineering started. See some of my origami projects from 9th and 10th grade:
        </p>
        <p>
          <a
            className="page-cta"
            href="https://www.flickr.com/photos/199674925@N06/albums/"
            target="_blank"
            rel="noopener noreferrer"
          >
            See more of my folds on Flickr<span className="arrow" aria-hidden="true">↗</span>
          </a>
        </p>
      </header>

      <ul className="fold-list">
        {folds.map((fold) => (
          <li key={fold.title} className="fold">
            <h2 className="fold-title">
              {fold.title} <span className="fold-year">({fold.year})</span>
            </h2>
            <p className="fold-caption">{fold.caption}</p>
            <div className={`fold-images${fold.creasePattern || fold.diagrams ? '' : ' fold-images--single'}`}>
              {fold.creasePattern && (
                <figure>
                  <img
                    className="fold-cp"
                    src={fold.creasePattern.src}
                    alt={fold.creasePattern.alt}
                    width={1008}
                    height={1008}
                  />
                  <figcaption>Crease pattern</figcaption>
                </figure>
              )}
              {fold.diagrams && (
                <figure>
                  <a href={fold.diagrams.pdf} target="_blank" rel="noopener noreferrer" className="fold-diagrams">
                    <Image
                      className="fold-cp"
                      src={fold.diagrams.preview}
                      alt={`First page of the ${fold.title} diagrams`}
                      width={fold.diagrams.width}
                      height={fold.diagrams.height}
                      sizes="(max-width: 800px) 100vw, 50vw"
                    />
                  </a>
                  <figcaption>
                    <a href={fold.diagrams.pdf} target="_blank" rel="noopener noreferrer">
                      {fold.diagrams.label}
                      <span className="arrow" aria-hidden="true">↗</span>
                    </a>
                  </figcaption>
                </figure>
              )}
              <figure>
                <Image
                  src={fold.photo.src}
                  alt={fold.photo.alt}
                  width={fold.photo.width}
                  height={fold.photo.height}
                  quality={90}
                  sizes={fold.creasePattern || fold.diagrams ? '(max-width: 800px) 100vw, 50vw' : '100vw'}
                />
                <figcaption>Folded model</figcaption>
              </figure>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
