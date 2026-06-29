import { NextRequest, NextResponse } from 'next/server';
import {
  CODING_COOKIE,
  codingSessionCookieOptions,
  createCodingSessionToken,
  verifyCodingAnswer,
} from '@/lib/coding-auth';

export async function POST(request: NextRequest) {
  const { answer } = await request.json();

  if (!answer || !verifyCodingAnswer(answer)) {
    return NextResponse.json({ error: 'Incorrect answer' }, { status: 401 });
  }

  const token = createCodingSessionToken();
  const response = NextResponse.json({ success: true });
  response.cookies.set(CODING_COOKIE, token, codingSessionCookieOptions());
  return response;
}
