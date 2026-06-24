'use client';

import { useEffect, useState, type ReactNode } from 'react';

const IMAGE_MD = /!\[([^\]]*)\]\(([^)]+)\)/g;
const LINK_MD = /^\[([^\]]+)\]\(([^)]+)\)$/;
const VIDEO_EXT = /\.(mov|mp4|webm|m4v)(\?|$)/i;
const PDF_EXT = /\.pdf(\?|$)/i;

function isVideoUrl(url: string): boolean {
  return VIDEO_EXT.test(url);
}

function isPdfUrl(url: string): boolean {
  return PDF_EXT.test(url);
}

function isCaptionLine(line: string): boolean {
  const t = line.trim();
  return t.startsWith('*') && t.endsWith('*') && !t.slice(1, -1).includes('*');
}

function isRuleLine(line: string): boolean {
  const t = line.trim();
  return /^_{4,}$/.test(t) || /^-{3,}$/.test(t);
}

function parseCaption(line: string): string {
  return line.trim().slice(1, -1);
}

function Figure({
  children,
  caption,
}: {
  children: ReactNode;
  caption?: string;
}) {
  return (
    <figure className="md-figure">
      {children}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

function BlockImage({ src, alt }: { src: string; alt: string }) {
  return (
    <Figure caption={alt || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" />
    </Figure>
  );
}

function BlockVideo({ src, title }: { src: string; title: string }) {
  return (
    <Figure caption={title || undefined}>
      <video src={src} controls playsInline preload="metadata" />
    </Figure>
  );
}

function BlockPdf({ src, title }: { src: string; title: string }) {
  return (
    <Figure caption={title || undefined}>
      <iframe
        src={src}
        title={title || 'PDF document'}
        className="md-pdf"
      />
      <p className="md-pdf-fallback">
        <a href={src} target="_blank" rel="noopener noreferrer">
          Open PDF in a new tab
        </a>
      </p>
    </Figure>
  );
}

function getLineVideos(line: string): { alt: string; src: string }[] {
  const { images } = extractMediaFromLine(line);
  return images.filter((img) => isVideoUrl(img.src));
}

function isVideoOnlyLine(line: string): boolean {
  const videos = getLineVideos(line);
  if (videos.length === 0) return false;
  const linkOnly = line.trim().match(LINK_MD);
  if (linkOnly && isVideoUrl(linkOnly[2]) && videos.length === 0) return true;
  const { rest } = extractMediaFromLine(line);
  return rest === '' && videos.length > 0;
}

function extractMediaFromLine(line: string): { images: { alt: string; src: string }[]; rest: string } {
  const images: { alt: string; src: string }[] = [];
  let rest = line;
  let match: RegExpExecArray | null;
  const re = new RegExp(IMAGE_MD.source, 'g');
  while ((match = re.exec(line)) !== null) {
    images.push({ alt: match[1], src: match[2] });
  }
  if (images.length > 0) {
    rest = line.replace(IMAGE_MD, '').trim();
  }
  return { images, rest };
}

function parseInline(text: string): ReactNode {
  const parts: ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    const imgMatch = remaining.match(/^!\[([^\]]*)\]\(([^)]+)\)/);
    if (imgMatch) {
      const src = imgMatch[2];
      const alt = imgMatch[1];
      if (isVideoUrl(src)) {
        parts.push(<BlockVideo key={key++} src={src} title={alt} />);
      } else if (isPdfUrl(src)) {
        parts.push(<BlockPdf key={key++} src={src} title={alt} />);
      } else {
        parts.push(<BlockImage key={key++} src={src} alt={alt} />);
      }
      remaining = remaining.slice(imgMatch[0].length);
      continue;
    }

    const codeMatch = remaining.match(/^`([^`]+)`/);
    if (codeMatch) {
      parts.push(<code key={key++}>{codeMatch[1]}</code>);
      remaining = remaining.slice(codeMatch[0].length);
      continue;
    }

    const boldMatch = remaining.match(/^\*\*([^*]+)\*\*/);
    if (boldMatch) {
      parts.push(<strong key={key++}>{boldMatch[1]}</strong>);
      remaining = remaining.slice(boldMatch[0].length);
      continue;
    }

    const italicMatch = remaining.match(/^\*([^*]+)\*/);
    if (italicMatch) {
      parts.push(<em key={key++}>{italicMatch[1]}</em>);
      remaining = remaining.slice(italicMatch[0].length);
      continue;
    }

    const linkMatch = remaining.match(/^\[([^\]]+)\]\(([^)]+)\)/);
    if (linkMatch) {
      const href = linkMatch[2];
      if (isVideoUrl(href)) {
        parts.push(<BlockVideo key={key++} src={href} title={linkMatch[1]} />);
      } else {
        parts.push(
          <a key={key++} href={href} target="_blank" rel="noopener noreferrer">
            {linkMatch[1]}
          </a>
        );
      }
      remaining = remaining.slice(linkMatch[0].length);
      continue;
    }

    const nextSpecial = remaining.search(/[!`*\[]/);
    if (nextSpecial === -1) {
      parts.push(remaining);
      break;
    }
    if (nextSpecial === 0) {
      parts.push(remaining[0]);
      remaining = remaining.slice(1);
    } else {
      parts.push(remaining.slice(0, nextSpecial));
      remaining = remaining.slice(nextSpecial);
    }
  }

  return parts.length === 1 ? parts[0] : parts;
}

function parseListBlock(
  lines: string[],
  start: number,
  ordered: boolean
): { node: ReactNode; nextIndex: number } {
  const items: { content: string; children: string[] }[] = [];
  let i = start;
  const itemRe = ordered ? /^(\d+)\.\s+(.*)$/ : /^[-*]\s+(.*)$/;

  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '') break;

    const subMatch = line.match(/^(\s{2,})[-*]\s+(.*)$/);
    if (subMatch && items.length > 0) {
      items[items.length - 1].children.push(subMatch[2]);
      i++;
      continue;
    }

    const match = line.match(itemRe);
    if (!match) break;

    items.push({
      content: ordered ? match[2] : match[1],
      children: [],
    });
    i++;
  }

  const ListTag = ordered ? 'ol' : 'ul';
  const node = (
    <ListTag>
      {items.map((item, idx) => (
        <li key={idx}>
          {parseInline(item.content)}
          {item.children.length > 0 && (
            <ul>
              {item.children.map((child, cidx) => (
                <li key={cidx}>{parseInline(child)}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ListTag>
  );

  return { node, nextIndex: i };
}

function parseMarkdown(content: string): ReactNode[] {
  const lines = content.split('\n');
  const elements: ReactNode[] = [];
  let i = 0;
  let key = 0;

  const push = (node: ReactNode) => {
    elements.push(<div key={key++}>{node}</div>);
  };

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      push(
        <pre>
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      i++;
      continue;
    }

    if (line.startsWith('#### ')) {
      push(<h4>{parseInline(line.slice(5))}</h4>);
      i++;
      continue;
    }
    if (line.startsWith('### ')) {
      push(<h3>{parseInline(line.slice(4))}</h3>);
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      push(<h2>{parseInline(line.slice(3))}</h2>);
      i++;
      continue;
    }
    if (line.startsWith('# ')) {
      push(<h1>{parseInline(line.slice(2))}</h1>);
      i++;
      continue;
    }

    if (isRuleLine(line)) {
      push(<hr />);
      i++;
      continue;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      const { node, nextIndex } = parseListBlock(lines, i, false);
      push(node);
      i = nextIndex;
      continue;
    }

    if (line.match(/^\d+\. /)) {
      const { node, nextIndex } = parseListBlock(lines, i, true);
      push(node);
      i = nextIndex;
      continue;
    }

    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      push(<blockquote>{parseInline(quoteLines.join(' '))}</blockquote>);
      continue;
    }

    if (line.includes('|') && lines[i + 1]?.match(/^\|?[\s-:|]+\|?$/)) {
      const tableRows: string[][] = [];
      const headerCells = line.split('|').filter(Boolean).map((c) => c.trim());
      tableRows.push(headerCells);
      i += 2;
      while (i < lines.length && lines[i].includes('|')) {
        const cells = lines[i].split('|').filter(Boolean).map((c) => c.trim());
        tableRows.push(cells);
        i++;
      }
      push(
        <table>
          <thead>
            <tr>
              {tableRows[0].map((cell, idx) => (
                <th key={idx}>{parseInline(cell)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableRows.slice(1).map((row, rowIdx) => (
              <tr key={rowIdx}>
                {row.map((cell, cellIdx) => (
                  <td key={cellIdx}>{parseInline(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
      continue;
    }

    if (isVideoOnlyLine(line)) {
      const videos: { alt: string; src: string }[] = [];
      while (i < lines.length && isVideoOnlyLine(lines[i])) {
        const linkMatch = lines[i].trim().match(LINK_MD);
        if (linkMatch && isVideoUrl(linkMatch[2])) {
          videos.push({ alt: linkMatch[1], src: linkMatch[2] });
        } else {
          videos.push(...getLineVideos(lines[i]));
        }
        i++;
      }
      if (videos.length >= 2) {
        push(
          <div className="md-figure-row">
            {videos.map((v, idx) => (
              <BlockVideo key={idx} src={v.src} title={v.alt} />
            ))}
          </div>
        );
      } else if (videos.length === 1) {
        push(<BlockVideo src={videos[0].src} title={videos[0].alt} />);
      }
      continue;
    }

    const { images } = extractMediaFromLine(line);
    const linkOnly = line.trim().match(LINK_MD);
    if (images.length > 0 || (linkOnly && isVideoUrl(linkOnly[2]))) {
      let caption =
        i + 1 < lines.length && isCaptionLine(lines[i + 1]) ? parseCaption(lines[i + 1]) : undefined;

      if (images.length > 0) {
        const allVideos = images.length > 1 && images.every((img) => isVideoUrl(img.src));
        if (allVideos) {
          push(
            <div className="md-figure-row">
              {images.map((img, idx) => (
                <BlockVideo key={idx} src={img.src} title={img.alt} />
              ))}
            </div>
          );
        } else {
          for (const img of images) {
            if (isVideoUrl(img.src)) {
              push(<BlockVideo src={img.src} title={img.alt || ''} />);
            } else if (isPdfUrl(img.src)) {
              push(<BlockPdf src={img.src} title={img.alt || caption || ''} />);
              caption = undefined;
            } else {
              push(<BlockImage src={img.src} alt={img.alt || caption || ''} />);
              caption = undefined;
            }
          }
        }
        if (caption) i++;
      } else if (linkOnly) {
        push(<BlockVideo src={linkOnly[2]} title={linkOnly[1]} />);
        if (caption) i++;
      }
      i++;
      continue;
    }

    if (line.trim() === '') {
      i++;
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].startsWith('#') &&
      !lines[i].startsWith('```') &&
      !lines[i].startsWith('- ') &&
      !lines[i].startsWith('* ') &&
      !lines[i].match(/^\d+\. /) &&
      !lines[i].startsWith('>') &&
      !isRuleLine(lines[i]) &&
      !(lines[i].includes('|') && lines[i + 1]?.match(/^\|?[\s-:|]+\|?$/)) &&
      extractMediaFromLine(lines[i]).images.length === 0 &&
      !(lines[i].trim().match(LINK_MD) && isVideoUrl(lines[i].trim().match(LINK_MD)![2]))
    ) {
      paragraphLines.push(lines[i]);
      i++;
    }
    if (paragraphLines.length > 0) {
      push(<p>{parseInline(paragraphLines.join(' '))}</p>);
    }
  }

  return elements;
}

interface MDXContentProps {
  source: string;
}

export function MDXContent({ source }: MDXContentProps) {
  const [content, setContent] = useState<ReactNode[]>([]);

  useEffect(() => {
    setContent(parseMarkdown(source));
  }, [source]);

  return <article className="md-content">{content}</article>;
}
