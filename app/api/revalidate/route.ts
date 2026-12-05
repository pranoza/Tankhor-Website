import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

function verifySecret(provided: string | null, expected: string): boolean {
  if (!provided || !expected) return false;
  const providedDigest = crypto.createHash('sha256').update(provided).digest();
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(providedDigest, expectedDigest);
}

export async function POST(req: NextRequest) {
  const configuredSecret = process.env.DIRECTUS_REVALIDATE_SECRET?.trim();
  if (!configuredSecret) {
    return NextResponse.json(
      { ok: false, error: 'Revalidation webhook is not configured on the server.' },
      { status: 503 }
    );
  }

  const headerSecret = req.headers.get('x-revalidate-secret');
  const authHeader = req.headers.get('authorization');
  const bearerSecret = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const providedSecret = headerSecret || bearerSecret;

  if (!verifySecret(providedSecret, configuredSecret)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  let body: {
    collection?: string;
    slug?: string;
    old_slug?: string;
    category_slug?: string;
    keys?: Array<string | number>;
    payload?: {
      slug?: string;
      old_slug?: string;
    };
  } = {};

  try {
    const text = await req.text();
    if (text) {
      body = JSON.parse(text);
    }
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const slug = body.slug || body.payload?.slug;
  const collection = body.collection;

  revalidateTag('blog');
  revalidateTag('blog-posts');
  revalidateTag('blog-categories');
  revalidateTag('blog-redirects');

  if (slug && typeof slug === 'string') {
    revalidateTag(`blog-post-${slug}`);
    revalidatePath(`/blog/${slug}`);
  }

  if (body.category_slug && typeof body.category_slug === 'string') {
    revalidatePath(`/blog/category/${body.category_slug}`);
  }

  if (collection === 'blog_categories' || collection === 'blog_posts' || !collection) {
    revalidatePath('/blog');
    revalidatePath('/blog/category/[slug]', 'page');
    revalidatePath('/blog/[slug]', 'page');
    revalidatePath('/sitemap.xml');
  }

  return NextResponse.json({
    ok: true,
    revalidated: true,
    collection: collection || 'all',
    slug: slug || null,
    timestamp: new Date().toISOString(),
  });
}
