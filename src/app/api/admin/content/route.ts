import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import {
  buildBlogMdx,
  buildProjectMdx,
  deleteContent,
  listContent,
  parseBlogFrontmatter,
  parseProjectFrontmatter,
  readContent,
  saveContent,
  type ContentType,
} from '@/lib/admin-content';

async function requireAuth() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

function parseType(value: string | null): ContentType | null {
  if (value === 'blog' || value === 'projects') return value;
  return null;
}

export async function GET(request: NextRequest) {
  const denied = await requireAuth();
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const type = parseType(searchParams.get('type'));
  const slug = searchParams.get('slug');

  if (!type) {
    return NextResponse.json({ error: 'type required (blog or projects)' }, { status: 400 });
  }

  if (slug) {
    const item = readContent(type, slug);
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(item);
  }

  return NextResponse.json({ items: listContent(type) });
}

export async function POST(request: NextRequest) {
  const denied = await requireAuth();
  if (denied) return denied;

  try {
    const body = await request.json();
    const type = parseType(body.type);
    const slug = body.slug as string;
    const previousSlug = body.previousSlug as string | undefined;

    if (!type || !slug) {
      return NextResponse.json({ error: 'type and slug required' }, { status: 400 });
    }

    let mdx: string;
    if (type === 'blog') {
      const fields = parseBlogFrontmatter(body.fields || {});
      fields.title = body.fields?.title ?? fields.title;
      fields.description = body.fields?.description ?? fields.description;
      fields.tags = body.fields?.tags ?? fields.tags;
      fields.date = body.fields?.date ?? fields.date;
      fields.published = body.fields?.published ?? fields.published;
      mdx = buildBlogMdx(fields, body.content || '');
    } else {
      const fields = parseProjectFrontmatter(body.fields || {});
      fields.title = body.fields?.title ?? fields.title;
      fields.description = body.fields?.description ?? fields.description;
      fields.tags = body.fields?.tags ?? fields.tags;
      fields.featured = body.fields?.featured ?? fields.featured;
      fields.category = body.fields?.category ?? fields.category;
      fields.demoLink = body.fields?.demoLink ?? fields.demoLink;
      fields.githubLink = body.fields?.githubLink ?? fields.githubLink;
      mdx = buildProjectMdx(fields, body.content || '');
    }

    saveContent(type, slug, mdx, previousSlug);
    const normalized = slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-');
    return NextResponse.json({ success: true, slug: normalized });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const denied = await requireAuth();
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const type = parseType(searchParams.get('type'));
  const slug = searchParams.get('slug');

  if (!type || !slug) {
    return NextResponse.json({ error: 'type and slug required' }, { status: 400 });
  }

  if (!deleteContent(type, slug)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
