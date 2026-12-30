import { timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { RELEASES_TAG } from '@/lib/releases';

/*
 * POST /api/revalidate refreshes the release data (latest version, changelog, version table and
 * download counts) right away, instead of waiting for the 30-minute cache. Call it from the
 * snoop-ui release workflow. It needs REVALIDATE_SECRET set on the server and sent as a bearer token.
 */

function authorized(request: Request, secret: string) {
  const sent = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  const a = Buffer.from(sent);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return Response.json({ error: 'REVALIDATE_SECRET is not set on the server.' }, { status: 503 });
  if (!authorized(request, secret)) return Response.json({ error: 'Unauthorized.' }, { status: 401 });
  /* expire: 0 means the next visitor gets fresh data, not the old copy while it refreshes. */
  revalidateTag(RELEASES_TAG, { expire: 0 });
  return Response.json({ revalidated: true, tag: RELEASES_TAG, at: new Date().toISOString() });
}