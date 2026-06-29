import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { readSiteSettings, writeSiteSettings } from '@/lib/site-settings';

async function requireAuth() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

export async function GET() {
  const denied = await requireAuth();
  if (denied) return denied;
  return NextResponse.json(readSiteSettings());
}

export async function PATCH(request: NextRequest) {
  const denied = await requireAuth();
  if (denied) return denied;

  try {
    const body = await request.json();
    const patch: { codingGateEnabled?: boolean } = {};

    if (typeof body.codingGateEnabled === 'boolean') {
      patch.codingGateEnabled = body.codingGateEnabled;
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: 'No valid settings provided' }, { status: 400 });
    }

    const settings = writeSiteSettings(patch);
    return NextResponse.json(settings);
  } catch {
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}
