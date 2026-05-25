import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BLOG_DIR = path.join(__dirname, '..', 'content', 'blog');
const MEDIA_DIR = path.join(__dirname, '..', 'public', 'blog', 'media');

const URL_PATTERN = /https?:\/\/[^\s)>\]"']+/g;
const IMAGE_MD = /!\[[^\]]*\]\(([^)]+)\)/g;
const LINK_MD = /\[([^\]]*)\]\(([^)]+)\)/g;

function sanitizeFilename(name) {
  return name
    .normalize('NFKD')
    .replace(/[\u2000-\u206F\u00A0]/g, '-')
    .replace(/[^\w.\-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 120);
}

function filenameFromUrl(url) {
  try {
    const u = new URL(url);
    const base = path.basename(u.pathname.split('?')[0]);
    const decoded = decodeURIComponent(base);
    const ext = path.extname(decoded) || '';
    const stem = sanitizeFilename(path.basename(decoded, ext) || 'asset');
    return `${stem}${ext || '.bin'}`;
  } catch {
    const hash = crypto.createHash('md5').update(url).digest('hex').slice(0, 10);
    return `asset-${hash}`;
  }
}

function collectUrls(content) {
  const urls = new Set();
  let m;
  const imgRe = new RegExp(IMAGE_MD.source, 'g');
  while ((m = imgRe.exec(content)) !== null) urls.add(m[1]);
  const linkRe = new RegExp(LINK_MD.source, 'g');
  while ((m = linkRe.exec(content)) !== null) {
    if (/\.(png|jpe?g|gif|webp|svg|mov|mp4|webm|m4v)(\?|$)/i.test(m[2])) urls.add(m[2]);
  }
  while ((m = URL_PATTERN.exec(content)) !== null) {
    if (/\.(png|jpe?g|gif|webp|svg|mov|mp4|webm|m4v)(\?|$)/i.test(m[0])) urls.add(m[0]);
  }
  return [...urls];
}

async function download(url, destPath) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; matthewnkim-portfolio/1.0)',
      Accept: 'image/*,video/*,*/*',
    },
    redirect: 'follow',
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

async function main() {
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
  const mapping = new Map();
  const usedNames = new Set();

  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.mdx'));
  const allUrls = new Set();
  for (const file of files) {
    const content = fs.readFileSync(path.join(BLOG_DIR, file), 'utf8');
    collectUrls(content).forEach((u) => allUrls.add(u));
  }

  console.log(`Found ${allUrls.size} media URLs`);

  for (const url of allUrls) {
    let name = filenameFromUrl(url);
    if (usedNames.has(name)) {
      const ext = path.extname(name);
      const stem = path.basename(name, ext);
      const hash = crypto.createHash('md5').update(url).digest('hex').slice(0, 6);
      name = `${stem}-${hash}${ext}`;
    }
    usedNames.add(name);

    const dest = path.join(MEDIA_DIR, name);
    const publicPath = `/blog/media/${name}`;

    if (fs.existsSync(dest)) {
      mapping.set(url, publicPath);
      console.log(`  skip (exists): ${name}`);
      continue;
    }

    try {
      const bytes = await download(url, dest);
      mapping.set(url, publicPath);
      console.log(`  ok ${name} (${bytes} bytes)`);
    } catch (err) {
      console.warn(`  FAIL ${url}: ${err.message}`);
    }
  }

  for (const file of files) {
    const filePath = path.join(BLOG_DIR, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let changed = false;
    for (const [from, to] of mapping) {
      if (content.includes(from)) {
        content = content.split(from).join(to);
        changed = true;
      }
    }
    if (changed) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated ${file}`);
    }
  }

  console.log('Done.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
