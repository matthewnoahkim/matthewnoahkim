import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

export const CODING_COOKIE = 'coding_access';

const CODING_ANSWER = 'thermodynamics';

function getSecret(): string {
  return (
    process.env.CODING_SECRET ||
    process.env.ADMIN_SECRET ||
    process.env.ADMIN_PASSWORD ||
    'matthewnkim-coding-gate'
  );
}

export function verifyCodingAnswer(answer: string): boolean {
  const normalized = answer.trim().toLowerCase();
  try {
    const a = Buffer.from(normalized);
    const b = Buffer.from(CODING_ANSWER);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function createCodingSessionToken(): string {
  return createHmac('sha256', getSecret()).update('matthewnkim-coding-access').digest('hex');
}

export async function isCodingAuthenticated(): Promise<boolean> {
  const token = (await cookies()).get(CODING_COOKIE)?.value;
  if (!token) return false;
  const expected = createCodingSessionToken();
  try {
    const a = Buffer.from(token);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function codingSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  };
}
