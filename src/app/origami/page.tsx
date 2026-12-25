/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import DiagramPager from './DiagramPager';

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
  /** Step-by-step diagrams: a PDF, previewed one page at a time */
  diagrams?: { pdf: string; pages: string[]; width: number; height: number };
  photo: { src: string; alt: string; width: number; height: number };
};

const folds: Fold[] = [
  {
    title: 'Ancient Dragon',
    year: 2026,
    caption: 'Designed by Satoshi Kamiya.',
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
    caption: 'My design for the 2025 UC Berkeley convention.',
    diagrams: {
      pdf: '/sea-lion-diagrams.pdf',
      pages: [1, 2, 3, 4, 5].map((n) => `/images/origami/sea-lion-diagrams-p${n}.png`),
      width: 1105,
      height: 1430,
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
    caption: 'My design, based off a 32x32 grid.',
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
    caption: 'My design, based off 30 degree references.',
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
      <Link className="back-link" href="/">
        <span aria-hidden="true">←</span> Home
      </Link>
      <header className="origami-header">
        <h1 className="origami-title">Origami</h1>
        <p>
          Folding origami is where a lot of my engineering started. See some of my origami projects below:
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
                <DiagramPager title={fold.title} {...fold.diagrams} />
              )}
              <figure>
                <Image
                  src={fold.photo.src}
                  alt={fold.photo.alt}
                  width={fold.photo.width}
                  height={fold.photo.height}
                  quality={90}
                  sizes={fold.creasePattern || fold.diagrams ? '(max-width: 800px) 100vw, (max-width: 1024px) 50vw, 25vw' : '(max-width: 1024px) 100vw, 50vw'}
                />
                <figcaption>Folded model</figcaption>
              </figure>
            </div>
          </li>
        ))}
      </ul>

      <p className="origami-more">
        <a
          className="page-cta"
          href="https://www.flickr.com/photos/199674925@N06/albums/"
          target="_blank"
          rel="noopener noreferrer"
        >
          See more of my folds on Flickr<span className="arrow" aria-hidden="true">↗</span>
        </a>
      </p>
    </div>
  );
}
