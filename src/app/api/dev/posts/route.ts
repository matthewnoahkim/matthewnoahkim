import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const CONTENT_DIR = path.join(process.cwd(), 'content');

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type'); // 'blog' or 'projects'
  const slug = searchParams.get('slug');

  if (!type) {
    return NextResponse.json({ error: 'Type required' }, { status: 400 });
  }

  const dir = path.join(CONTENT_DIR, type);

  if (!fs.existsSync(dir)) {
    return NextResponse.json({ posts: [] });
  }

  // Get single post
  if (slug) {
    const filePath = path.join(dir, `${slug}.mdx`);
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(fileContents);
    return NextResponse.json({ slug, frontmatter: data, content });
  }

  // List all posts
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.mdx'));
  const posts = files.map(file => {
    const filePath = path.join(dir, file);
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data } = matter(fileContents);
    return {
      slug: file.replace('.mdx', ''),
      ...data,
    };
  });

  return NextResponse.json({ posts });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, slug, content } = body;

    if (!type || !slug || !content) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const dir = path.join(CONTENT_DIR, type);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const filePath = path.join(dir, `${slug}.mdx`);
    fs.writeFileSync(filePath, content, 'utf8');

    return NextResponse.json({ success: true, path: filePath });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const slug = searchParams.get('slug');

    if (!type || !slug) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const filePath = path.join(CONTENT_DIR, type, `${slug}.mdx`);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}

