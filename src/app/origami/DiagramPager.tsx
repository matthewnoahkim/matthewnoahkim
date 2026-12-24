'use client';

import Image from 'next/image';
import { useState } from 'react';

type Props = {
  title: string;
  /** The full diagrams PDF; clicking the preview opens it at the page being shown */
  pdf: string;
  /** One preview image per PDF page, in order */
  pages: string[];
  width: number;
  height: number;
};

/** Preview of a diagrams PDF, one page at a time, with Back / Next buttons underneath */
export default function DiagramPager({ title, pdf, pages, width, height }: Props) {
  const [page, setPage] = useState(0);
  const last = pages.length - 1;

  return (
    <figure>
      <a
        href={`${pdf}#page=${page + 1}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fold-diagrams"
        aria-label={`Open the ${title} diagrams PDF (page ${page + 1} of ${pages.length})`}
      >
        <Image
          className="fold-cp"
          src={pages[page]}
          alt={`Page ${page + 1} of the ${title} diagrams`}
          width={width}
          height={height}
          sizes="(max-width: 800px) 100vw, 50vw"
        />
      </a>
      <div className="diagram-pager">
        <button type="button" onClick={() => setPage(page - 1)} disabled={page === 0}>
          ← Back
        </button>
        <span aria-live="polite">
          Page {page + 1} of {pages.length}
        </span>
        <button type="button" onClick={() => setPage(page + 1)} disabled={page === last}>
          Next →
        </button>
      </div>
    </figure>
  );
}
