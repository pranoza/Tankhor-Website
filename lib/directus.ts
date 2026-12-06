import type { BlogCategory, BlogPost, BlogRedirect } from './blogTypes';

const DEFAULT_DIRECTUS_URL = 'https://api.tankhor.com';

export function getDirectusBaseUrl(): string {
  const configured = process.env.DIRECTUS_URL?.trim();
  if (!configured) return DEFAULT_DIRECTUS_URL;
  return configured.replace(/\/$/, '');
}

export function getDirectusAssetUrl(
  asset: string | { id: string } | null | undefined,
  options?: { width?: number; quality?: number; format?: 'webp' | 'avif' | 'jpg' }
): string | null {
  if (!asset) return null;
  const baseUrl = getDirectusBaseUrl();
  let assetId: string | null = null;

  if (typeof asset === 'string') {
    if (asset.startsWith('http://') || asset.startsWith('https://')) {
      return asset;
    }
    if (asset.startsWith('/assets/')) {
      assetId = asset.replace('/assets/', '').split('?')[0];
    } else {
      assetId = asset;
    }
  } else if (typeof asset === 'object' && asset.id) {
    assetId = asset.id;
  }

  if (!assetId) return null;

  const params = new URLSearchParams();
  if (options?.width) params.set('width', String(options.width));
  if (options?.quality) params.set('quality', String(options.quality));
  if (options?.format) params.set('format', options.format);

  const qs = params.toString();
  return `${baseUrl}/assets/${encodeURIComponent(assetId)}${qs ? `?${qs}` : ''}`;
}

interface DirectusFetchOptions {
  tags?: string[];
  revalidate?: number;
}

async function directusFetch<T>(
  path: string,
  options: DirectusFetchOptions = {}
): Promise<T | null> {
  const baseUrl = getDirectusBaseUrl();
  const token = process.env.DIRECTUS_TOKEN?.trim();

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    const res = await fetch(`${baseUrl}${path}`, {
      headers,
      signal: controller.signal,
      next: {
        revalidate: options.revalidate ?? 300,
        tags: options.tags ?? ['blog'],
      },
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error(`[Directus] GET ${path} failed with ${res.status}: ${errText.slice(0, 300)}`);
      return null;
    }

    const json = await res.json();
    return (json?.data ?? null) as T | null;
  } catch (err) {
    console.error(`[Directus] GET ${path} error:`, err instanceof Error ? err.message : String(err));
    return null;
  }
}

// Use wildcard field selection so missing or restricted optional fields (e.g. cover_image_alt)
// never cause Directus to reject the entire request with 403 FORBIDDEN.
const POST_LIST_FIELDS = '*,category.*,author.*';
const POST_DETAIL_FIELDS = '*,category.*,author.*';

export interface GetBlogPostsParams {
  page?: number;
  limit?: number;
  categorySlug?: string;
  searchQuery?: string;
}

export interface PaginatedBlogPosts {
  posts: BlogPost[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function getPublishedBlogPosts(
  params: GetBlogPostsParams = {}
): Promise<PaginatedBlogPosts> {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 9));
  const offset = (page - 1) * limit;

  const query = new URLSearchParams();
  query.set('fields', POST_LIST_FIELDS);
  query.set('filter[status][_eq]', 'published');
  query.set('sort', '-is_featured,-published_at');
  query.set('limit', String(limit));
  query.set('offset', String(offset));
  query.set('meta', 'filter_count');

  if (params.categorySlug) {
    query.set('filter[category][slug][_eq]', params.categorySlug);
  }

  if (params.searchQuery && params.searchQuery.trim()) {
    query.set('search', params.searchQuery.trim());
  }

  const baseUrl = getDirectusBaseUrl();
  const token = process.env.DIRECTUS_TOKEN?.trim();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    const res = await fetch(`${baseUrl}/items/blog_posts?${query.toString()}`, {
      headers,
      signal: controller.signal,
      next: {
        revalidate: 300,
        tags: ['blog', 'blog-posts'],
      },
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error(`[Directus] GET /items/blog_posts failed with ${res.status}: ${errText.slice(0, 300)}`);
      return { posts: [], total: 0, page, limit, totalPages: 1 };
    }

    const json = await res.json();
    const posts = Array.isArray(json?.data) ? (json.data as BlogPost[]) : [];
    const total = Number(json?.meta?.filter_count ?? posts.length);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return { posts, total, page, limit, totalPages };
  } catch (err) {
    console.error('[Directus] GET /items/blog_posts error:', err instanceof Error ? err.message : String(err));
    return { posts: [], total: 0, page, limit, totalPages: 1 };
  }
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  if (!slug) return null;
  const query = new URLSearchParams();
  query.set('fields', POST_DETAIL_FIELDS);
  query.set('filter[slug][_eq]', slug);
  query.set('filter[status][_eq]', 'published');
  query.set('limit', '1');

  const data = await directusFetch<BlogPost[]>(`/items/blog_posts?${query.toString()}`, {
    revalidate: 300,
    tags: ['blog', 'blog-posts', `blog-post-${slug}`],
  });

  if (!data || !Array.isArray(data) || data.length === 0) {
    return null;
  }

  return data[0];
}

export async function getRelatedBlogPosts(
  currentSlug: string,
  categorySlug?: string | null,
  limit = 3
): Promise<BlogPost[]> {
  const query = new URLSearchParams();
  query.set('fields', POST_LIST_FIELDS);
  query.set('filter[status][_eq]', 'published');
  query.set('filter[slug][_neq]', currentSlug);
  query.set('sort', '-published_at');
  query.set('limit', String(limit));

  if (categorySlug) {
    query.set('filter[category][slug][_eq]', categorySlug);
  }

  const primary = await directusFetch<BlogPost[]>(`/items/blog_posts?${query.toString()}`, {
    revalidate: 300,
    tags: ['blog', 'blog-posts'],
  });

  if (primary && primary.length >= limit) {
    return primary;
  }

  // Fill remaining slots with latest posts from other categories if needed
  if (categorySlug) {
    const fallbackQuery = new URLSearchParams();
    fallbackQuery.set('fields', POST_LIST_FIELDS);
    fallbackQuery.set('filter[status][_eq]', 'published');
    fallbackQuery.set('filter[slug][_neq]', currentSlug);
    fallbackQuery.set('sort', '-published_at');
    fallbackQuery.set('limit', String(limit));

    const fallback = await directusFetch<BlogPost[]>(`/items/blog_posts?${fallbackQuery.toString()}`, {
      revalidate: 300,
      tags: ['blog', 'blog-posts'],
    });

    if (fallback) {
      const seen = new Set((primary ?? []).map((p) => p.slug));
      const merged = [...(primary ?? [])];
      for (const item of fallback) {
        if (!seen.has(item.slug) && merged.length < limit) {
          seen.add(item.slug);
          merged.push(item);
        }
      }
      return merged;
    }
  }

  return primary ?? [];
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  const query = new URLSearchParams();
  query.set('fields', '*');
  query.set('sort', 'sort,name');
  query.set('limit', '50');

  const data = await directusFetch<BlogCategory[]>(`/items/blog_categories?${query.toString()}`, {
    revalidate: 600,
    tags: ['blog', 'blog-categories'],
  });

  return Array.isArray(data) ? data : [];
}

export async function getBlogCategoryBySlug(slug: string): Promise<BlogCategory | null> {
  if (!slug) return null;
  const query = new URLSearchParams();
  query.set('fields', '*');
  query.set('filter[slug][_eq]', slug);
  query.set('limit', '1');

  const data = await directusFetch<BlogCategory[]>(`/items/blog_categories?${query.toString()}`, {
    revalidate: 600,
    tags: ['blog', 'blog-categories'],
  });

  if (!data || !Array.isArray(data) || data.length === 0) {
    return null;
  }

  return data[0];
}

export async function getBlogRedirectByOldSlug(oldSlug: string): Promise<BlogRedirect | null> {
  if (!oldSlug) return null;
  const query = new URLSearchParams();
  query.set('fields', '*');
  query.set('filter[old_slug][_eq]', oldSlug);
  query.set('limit', '1');

  const data = await directusFetch<BlogRedirect[]>(`/items/blog_redirects?${query.toString()}`, {
    revalidate: 300,
    tags: ['blog', 'blog-redirects'],
  });

  if (!data || !Array.isArray(data) || data.length === 0) {
    return null;
  }

  return data[0];
}

export async function getAllPublishedBlogSlugsForSitemap(): Promise<
  Array<{ slug: string; updatedAt?: string | null; publishedAt?: string | null; noindex?: boolean | null }>
> {
  const query = new URLSearchParams();
  query.set('fields', 'slug,date_updated,published_at,noindex');
  query.set('filter[status][_eq]', 'published');
  query.set('sort', '-published_at');
  query.set('limit', '1000');

  const data = await directusFetch<
    Array<{ slug: string; date_updated?: string | null; published_at?: string | null; noindex?: boolean | null }>
  >(`/items/blog_posts?${query.toString()}`, {
    revalidate: 300,
    tags: ['blog', 'blog-posts'],
  });

  if (!Array.isArray(data)) return [];

  return data
    .filter((item) => Boolean(item.slug) && !item.noindex)
    .map((item) => ({
      slug: item.slug,
      updatedAt: item.date_updated ?? null,
      publishedAt: item.published_at ?? null,
      noindex: item.noindex ?? false,
    }));
}

export function formatPersianDate(dateString?: string | null): string {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}
