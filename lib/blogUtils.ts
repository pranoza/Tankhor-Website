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

export function extractDirectusAssetId(
  asset: string | { id: string } | null | undefined
): string | null {
  if (!asset) return null;

  if (typeof asset === 'string') {
    const trimmed = asset.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('/assets/')) {
      return trimmed.replace('/assets/', '').split('?')[0] || null;
    }
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      try {
        const parsed = new URL(trimmed);
        if (parsed.pathname.startsWith('/assets/')) {
          return parsed.pathname.replace('/assets/', '').split('/')[0] || null;
        }
      } catch {
        return null;
      }
      return null;
    }
    return trimmed;
  }

  if (typeof asset === 'object' && asset.id) {
    return asset.id;
  }

  return null;
}

/**
 * Returns a clean same-origin URL for Next.js <Image> so the server can attach
 * DIRECTUS_TOKEN when needed and Next.js optimizes/caches the image once without
 * double WebP conversion or 403 rejections from unauthenticated /_next/image fetches.
 */
export function getBlogAssetProxyPath(
  asset: string | { id: string } | null | undefined
): string | null {
  if (!asset) return null;

  if (typeof asset === 'string' && (asset.startsWith('http://') || asset.startsWith('https://'))) {
    const extracted = extractDirectusAssetId(asset);
    if (extracted) {
      return `/api/cms-asset/${encodeURIComponent(extracted)}`;
    }
    return asset;
  }

  const assetId = extractDirectusAssetId(asset);
  if (!assetId) return null;

  return `/api/cms-asset/${encodeURIComponent(assetId)}`;
}
