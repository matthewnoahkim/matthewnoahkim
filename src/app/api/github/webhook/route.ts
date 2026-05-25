import { createHmac, timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getProjectSlugForRepo } from '@/lib/timeline';

function verifySignature(payload: string, signature: string | null): boolean {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret || !signature?.startsWith('sha256=')) return false;

  const expected = createHmac('sha256', secret).update(payload).digest('hex');
  const received = signature.slice(7);

  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(received));
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  const payload = await request.text();
  const signature = request.headers.get('x-hub-signature-256');
  const event = request.headers.get('x-github-event');

  if (!verifySignature(payload, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const body = JSON.parse(payload);

  if (event === 'ping') {
    return NextResponse.json({ ok: true, message: 'Webhook connected' });
  }

  if (event === 'push') {
    const repo = body.repository?.full_name as string | undefined;
    if (repo) {
      const slug = getProjectSlugForRepo(repo);
      if (slug) {
        revalidatePath(`/projects/${slug}/timeline`);
        revalidatePath('/projects');
      }
    }
    return NextResponse.json({ ok: true, revalidated: repo });
  }

  return NextResponse.json({ ok: true, ignored: event });
}
