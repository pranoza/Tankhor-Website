import { NextRequest, NextResponse } from 'next/server';
import { getDirectusBaseUrl } from '@/lib/directus';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const cleanId = id?.trim();

  if (!cleanId || !UUID_REGEX.test(cleanId)) {
    return NextResponse.json({ error: 'Invalid asset id' }, { status: 400 });
  }

  const baseUrl = getDirectusBaseUrl();
  const token = process.env.DIRECTUS_TOKEN?.trim();

  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const upstream = await fetch(`${baseUrl}/assets/${encodeURIComponent(cleanId)}`, {
      headers,
      signal: controller.signal,
      next: {
        revalidate: 86400,
        tags: ['blog', `cms-asset-${cleanId}`],
      },
    });

    clearTimeout(timeoutId);

    if (!upstream.ok || !upstream.body) {
      return new NextResponse(null, { status: upstream.status || 502 });
    }

    const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
    const contentLength = upstream.headers.get('content-length');

    const responseHeaders = new Headers({
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000',
    });

    if (contentLength) {
      responseHeaders.set('Content-Length', contentLength);
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers: responseHeaders,
    });
  } catch {
    return new NextResponse(null, { status: 504 });
  }
}
