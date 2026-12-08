import type { BlogCategory, BlogPost, BlogRedirect } from './blogTypes';

const DEFAULT_DIRECTUS_URL = 'https://api.tankhor.com';

const isBuildPhase = () => process.env.NEXT_PHASE === 'phase-production-build';

interface StaleCacheEntry<T> {
  value: T;
  updatedAt: number;
}

interface AssetAccessEntry {
  ok: boolean;
  expiresAt: number;
}

const globalForDirectus = globalThis as typeof globalThis & {
  __tankhorDirectusStaleCache?: Map<string, StaleCacheEntry<unknown>>;
  __tankhorDirectusAssetCache?: Map<string, AssetAccessEntry>;
};

function getStaleCache(): Map<string, StaleCacheEntry<unknown>> {
  if (!globalForDirectus.__tankhorDirectusStaleCache) {
    globalForDirectus.__tankhorDirectusStaleCache = new Map();
  }
  return globalForDirectus.__tankhorDirectusStaleCache;
}

function getAssetAccessCache(): Map<string, AssetAccessEntry> {
  if (!globalForDirectus.__tankhorDirectusAssetCache) {
    globalForDirectus.__tankhorDirectusAssetCache = new Map();
  }
  return globalForDirectus.__tankhorDirectusAssetCache;
}

function setStaleValue<T>(key: string, value: T): void {
  const cache = getStaleCache();
  // Prevent unbounded growth across long-lived processes
  if (cache.size > 500 && !cache.has(key)) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { value, updatedAt: Date.now() });
}

function getStaleValue<T>(key: string): T | undefined {
  const entry = getStaleCache().get(key);
  return entry ? (entry.value as T) : undefined;
}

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

async function fetchDirectusWithRetry(
  url: string,
  init: RequestInit & { next?: { revalidate?: number; tags?: string[] } },
  attempts = 2,
  timeoutMs = 8000
): Promise<Response> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(url, {
        ...init,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      // Retry transient upstream errors (429 / 5xx)
      if ((res.status === 429 || res.status >= 500) && attempt < attempts) {
        await new Promise((r) => setTimeout(r, 350 * attempt));
        continue;
      }

      return res;
    } catch (err) {
      clearTimeout(timeoutId);
      lastError = err;
      if (attempt < attempts) {
        await new Promise((r) => setTimeout(r, 350 * attempt));
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Directus request failed');
}

interface DirectusFetchOptions {
  tags?: string[];
  revalidate?: number;
  throwOnError?: boolean;
  cacheKey?: string;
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
    const res = await fetchDirectusWithRetry(`${baseUrl}${path}`, {
      headers,
      next: {
        revalidate: options.revalidate ?? 300,
        tags: options.tags ?? ['blog'],
      },
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error(`[Directus] GET ${path} failed with ${res.status}: ${errText.slice(0, 300)}`);

      if (options.cacheKey) {
        const stale = getStaleValue<T>(options.cacheKey);
        if (stale !== undefined) return stale;
      }

      if (options.throwOnError && !isBuildPhase()) {
        throw new Error(`Directus GET ${path} failed with ${res.status}`);
      }
      return null;
    }

    const json = await res.json();
    const data = (json?.data ?? null) as T | null;

    if (options.cacheKey && data !== null) {
      if (Array.isArray(data) && data.length === 0) {
        getStaleCache().delete(options.cacheKey);
      } else {
        setStaleValue(options.cacheKey, data);
      }
    }

    return data;
  } catch (err) {
    console.error(`[Directus] GET ${path} error:`, err instanceof Error ? err.message : String(err));

    if (options.cacheKey) {
      const stale = getStaleValue<T>(options.cacheKey);
      if (stale !== undefined) return stale;
    }

    if (options.throwOnError && !isBuildPhase()) {
      throw err instanceof Error ? err : new Error(`Directus GET ${path} failed`);
    }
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

  const cacheKey = `posts:${page}:${limit}:${params.categorySlug || ''}:${params.searchQuery?.trim() || ''}`;

  try {
    const res = await fetchDirectusWithRetry(`${baseUrl}/items/blog_posts?${query.toString()}`, {
      headers,
      next: {
        revalidate: 300,
        tags: ['blog', 'blog-posts'],
      },
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error(`[Directus] GET /items/blog_posts failed with ${res.status}: ${errText.slice(0, 300)}`);

      const stale = getStaleValue<PaginatedBlogPosts>(cacheKey);
      if (stale) return stale;

      if (!isBuildPhase()) {
        throw new Error(`Directus GET /items/blog_posts failed with ${res.status}`);
      }
      return { posts: [], total: 0, page, limit, totalPages: 1 };
    }

    const json = await res.json();
    const rawPosts = Array.isArray(json?.data) ? (json.data as BlogPost[]) : [];
    const posts = await sanitizePostsAssets(rawPosts);
    const total = Number(json?.meta?.filter_count ?? posts.length);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    const result: PaginatedBlogPosts = { posts, total, page, limit, totalPages };
    setStaleValue(cacheKey, result);
    return result;
  } catch (err) {
    console.error('[Directus] GET /items/blog_posts error:', err instanceof Error ? err.message : String(err));

    const stale = getStaleValue<PaginatedBlogPosts>(cacheKey);
    if (stale) return stale;

    if (!isBuildPhase()) {
      throw err instanceof Error ? err : new Error('Directus GET /items/blog_posts failed');
    }
    return { posts: [], total: 0, page, limit, totalPages: 1 };
  }
}

export async function getBlogPostBySlug(rawSlug: string): Promise<BlogPost | null> {
  const slug = rawSlug?.trim();
  if (!slug) return null;

  const query = new URLSearchParams();
  query.set('fields', POST_DETAIL_FIELDS);
  query.set('filter[slug][_eq]', slug);
  query.set('filter[status][_eq]', 'published');
  query.set('limit', '1');

  const data = await directusFetch<BlogPost[]>(`/items/blog_posts?${query.toString()}`, {
    revalidate: 300,
    tags: ['blog', 'blog-posts', `blog-post-${slug}`],
    throwOnError: true,
    cacheKey: `post:${slug}`,
  });

  if (!data || !Array.isArray(data) || data.length === 0) {
    return null;
  }

  const sanitized = await sanitizePostsAssets([data[0]]);
  return sanitized[0] ?? data[0];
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
    return sanitizePostsAssets(primary);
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
      return sanitizePostsAssets(merged);
    }
  }

  return sanitizePostsAssets(primary ?? []);
}

export async function isDirectusAssetAccessible(
  asset: string | { id: string } | null | undefined
): Promise<boolean> {
  if (!asset) return false;

  let assetId: string | null = null;
  if (typeof asset === 'string') {
    const trimmed = asset.trim();
    if (!trimmed) return false;
    if (trimmed.startsWith('/assets/')) {
      assetId = trimmed.replace('/assets/', '').split('?')[0] || null;
    } else if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      try {
        const parsed = new URL(trimmed);
        if (parsed.pathname.startsWith('/assets/')) {
          assetId = parsed.pathname.replace('/assets/', '').split('/')[0] || null;
        } else {
          return true;
        }
      } catch {
        return false;
      }
    } else {
      assetId = trimmed;
    }
  } else if (typeof asset === 'object' && asset.id) {
    assetId = asset.id;
  }

  if (!assetId) return false;

  // Check in-memory TTL cache so asset checks never shrink route-level ISR revalidate
  const assetCache = getAssetAccessCache();
  const cached = assetCache.get(assetId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.ok;
  }

  const baseUrl = getDirectusBaseUrl();
  const token = process.env.DIRECTUS_TOKEN?.trim();
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const res = await fetch(`${baseUrl}/assets/${encodeURIComponent(assetId)}`, {
      method: 'HEAD',
      headers,
      signal: controller.signal,
      cache: 'no-store',
    });

    clearTimeout(timeoutId);
    const ok = res.ok;
    assetCache.set(assetId, {
      ok,
      expiresAt: Date.now() + (ok ? 5 * 60_000 : 45_000),
    });
    return ok;
  } catch {
    assetCache.set(assetId, {
      ok: false,
      expiresAt: Date.now() + 30_000,
    });
    return false;
  }
}

export async function sanitizePostsAssets(posts: BlogPost[]): Promise<BlogPost[]> {
  if (!posts.length) return posts;

  const uniqueIds = new Map<string, boolean>();
  const assetsToCheck: Array<string | { id: string }> = [];

  for (const post of posts) {
    if (post.cover_image) {
      const key = typeof post.cover_image === 'string' ? post.cover_image : post.cover_image.id;
      if (key && !uniqueIds.has(key)) {
        uniqueIds.set(key, false);
        assetsToCheck.push(post.cover_image);
      }
    }
    if (post.author?.avatar) {
      const key =
        typeof post.author.avatar === 'string' ? post.author.avatar : post.author.avatar.id;
      if (key && !uniqueIds.has(key)) {
        uniqueIds.set(key, false);
        assetsToCheck.push(post.author.avatar);
      }
    }
  }

  await Promise.all(
    assetsToCheck.map(async (asset) => {
      const key = typeof asset === 'string' ? asset : asset.id;
      const ok = await isDirectusAssetAccessible(asset);
      uniqueIds.set(key, ok);
    })
  );

  return posts.map((post) => {
    const coverKey = post.cover_image
      ? typeof post.cover_image === 'string'
        ? post.cover_image
        : post.cover_image.id
      : null;
    const avatarKey = post.author?.avatar
      ? typeof post.author.avatar === 'string'
        ? post.author.avatar
        : post.author.avatar.id
      : null;

    const coverOk = coverKey ? Boolean(uniqueIds.get(coverKey)) : false;
    const avatarOk = avatarKey ? Boolean(uniqueIds.get(avatarKey)) : false;

    return {
      ...post,
      cover_image: coverOk ? post.cover_image : null,
      author: post.author
        ? {
            ...post.author,
            avatar: avatarOk ? post.author.avatar : null,
          }
        : post.author,
    };
  });
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  const query = new URLSearchParams();
  query.set('fields', '*');
  query.set('sort', 'sort,name');
  query.set('limit', '50');

  const data = await directusFetch<BlogCategory[]>(`/items/blog_categories?${query.toString()}`, {
    revalidate: 600,
    tags: ['blog', 'blog-categories'],
    cacheKey: 'categories',
  });

  return Array.isArray(data) ? data : [];
}

export async function getBlogCategoryBySlug(rawSlug: string): Promise<BlogCategory | null> {
  const slug = rawSlug?.trim();
  if (!slug) return null;

  const query = new URLSearchParams();
  query.set('fields', '*');
  query.set('filter[slug][_eq]', slug);
  query.set('limit', '1');

  const data = await directusFetch<BlogCategory[]>(`/items/blog_categories?${query.toString()}`, {
    revalidate: 600,
    tags: ['blog', 'blog-categories'],
    throwOnError: true,
    cacheKey: `category:${slug}`,
  });

  if (!data || !Array.isArray(data) || data.length === 0) {
    return null;
  }

  return data[0];
}

export async function getBlogRedirectByOldSlug(rawOldSlug: string): Promise<BlogRedirect | null> {
  const oldSlug = rawOldSlug?.trim();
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
    cacheKey: 'sitemap-slugs',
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
