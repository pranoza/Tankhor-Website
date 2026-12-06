import type { TocHeading } from './blogTypes';

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'hr',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'del',
  'mark',
  'blockquote',
  'ul',
  'ol',
  'li',
  'a',
  'img',
  'figure',
  'figcaption',
  'pre',
  'code',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'div',
  'span',
]);

const STRIP_WITH_CONTENT_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'form',
  'input',
  'textarea',
  'select',
  'button',
  'svg',
  'math',
  'meta',
  'link',
  'base',
]);

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  a: new Set(['href', 'title', 'target', 'rel']),
  img: new Set(['src', 'alt', 'title', 'width', 'height', 'loading', 'decoding']),
  th: new Set(['colspan', 'rowspan', 'scope']),
  td: new Set(['colspan', 'rowspan']),
  h2: new Set(['id']),
  h3: new Set(['id']),
  h4: new Set(['id']),
};

function sanitizeUrl(rawUrl: string, directusBaseUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const normalized = trimmed.replace(/[\u0000-\u001F\u007F\s]+/g, '').toLowerCase();
  if (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('vbscript:') ||
    normalized.startsWith('data:text/') ||
    normalized.startsWith('data:application/')
  ) {
    return null;
  }

  if (trimmed.startsWith('/assets/')) {
    const idPart = trimmed.replace('/assets/', '').split('?')[0];
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idPart)) {
      return `/api/cms-asset/${encodeURIComponent(idPart)}`;
    }
    return `${directusBaseUrl.replace(/\/$/, '')}${trimmed}`;
  }

  if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function decodeBasicEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&zwnj;/gi, '\u200c')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function stripTags(html: string): string {
  return decodeBasicEntities(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
}

function slugifyHeading(text: string, index: number): string {
  const cleaned = text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned ? `${cleaned}-${index}` : `section-${index}`;
}

export function processArticleHtml(
  rawHtml: string,
  directusBaseUrl: string
): { html: string; headings: TocHeading[]; wordCount: number; estimatedMinutes: number } {
  if (!rawHtml || typeof rawHtml !== 'string') {
    return { html: '', headings: [], wordCount: 0, estimatedMinutes: 1 };
  }

  // 1. Remove dangerous tags along with their inner content
  let cleaned = rawHtml;
  for (const tag of STRIP_WITH_CONTENT_TAGS) {
    const pairedRegex = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi');
    const selfClosingRegex = new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi');
    cleaned = cleaned.replace(pairedRegex, '').replace(selfClosingRegex, '');
  }

  // Remove HTML comments
  cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, '');

  // 2. Filter tags and attributes using a strict allowlist
  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (fullMatch, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase();

    // Downgrade h1 inside article body to h2 to preserve single H1 SEO hierarchy
    const effectiveTag = tag === 'h1' ? 'h2' : tag;

    if (!ALLOWED_TAGS.has(effectiveTag)) {
      return '';
    }

    const isClosing = fullMatch.startsWith('</');
    if (isClosing) {
      return `</${effectiveTag}>`;
    }

    const allowedForTag = ALLOWED_ATTRS[effectiveTag];
    const keptAttrs: string[] = [];

    if (allowedForTag && rawAttrs) {
      const attrRegex = /([a-zA-Z0-9:-]+)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
      let match: RegExpExecArray | null;
      while ((match = attrRegex.exec(rawAttrs)) !== null) {
        const attrName = match[1].toLowerCase();
        const attrValue = match[2] ?? match[3] ?? match[4] ?? '';

        if (attrName.startsWith('on') || !allowedForTag.has(attrName)) {
          continue;
        }

        if (attrName === 'href' || attrName === 'src') {
          const safeUrl = sanitizeUrl(attrValue, directusBaseUrl);
          if (!safeUrl) continue;
          keptAttrs.push(`${attrName}="${escapeAttr(safeUrl)}"`);
        } else {
          keptAttrs.push(`${attrName}="${escapeAttr(attrValue)}"`);
        }
      }
    }

    if (effectiveTag === 'a') {
      const hrefAttr = keptAttrs.find((a) => a.startsWith('href='));
      const isExternal = hrefAttr && !hrefAttr.includes('href="/') && !hrefAttr.includes('href="#') && !hrefAttr.includes('tankhor.com');
      if (isExternal) {
        if (!keptAttrs.some((a) => a.startsWith('target='))) {
          keptAttrs.push('target="_blank"');
        }
        if (!keptAttrs.some((a) => a.startsWith('rel='))) {
          keptAttrs.push('rel="noopener noreferrer nofollow"');
        }
      }
    }

    if (effectiveTag === 'img') {
      if (!keptAttrs.some((a) => a.startsWith('loading='))) {
        keptAttrs.push('loading="lazy"');
      }
      if (!keptAttrs.some((a) => a.startsWith('decoding='))) {
        keptAttrs.push('decoding="async"');
      }
      if (!keptAttrs.some((a) => a.startsWith('alt='))) {
        keptAttrs.push('alt=""');
      }
    }

    const selfClosing = effectiveTag === 'br' || effectiveTag === 'hr' || effectiveTag === 'img';
    const attrString = keptAttrs.length > 0 ? ` ${keptAttrs.join(' ')}` : '';
    return selfClosing ? `<${effectiveTag}${attrString} />` : `<${effectiveTag}${attrString}>`;
  });

  // 3. Extract h2/h3 headings and inject deterministic anchor IDs for TOC
  const headings: TocHeading[] = [];
  let headingCounter = 0;

  cleaned = cleaned.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (full, tag: string, attrs: string, inner: string) => {
    const level = tag.toLowerCase() === 'h2' ? 2 : 3;
    const plainText = stripTags(inner);
    if (!plainText) return full;

    headingCounter += 1;
    const existingIdMatch = attrs.match(/\sid="([^"]+)"/i);
    const id = existingIdMatch ? existingIdMatch[1] : slugifyHeading(plainText, headingCounter);

    headings.push({
      id,
      text: plainText,
      level,
    });

    if (existingIdMatch) {
      return `<${tag}${attrs}>${inner}</${tag}>`;
    }
    return `<${tag} id="${escapeAttr(id)}"${attrs}>${inner}</${tag}>`;
  });

  // 4. Compute word count and estimated reading time (~190 Persian words/min)
  const plainBody = stripTags(cleaned);
  const words = plainBody ? plainBody.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const estimatedMinutes = Math.max(1, Math.round(wordCount / 190));

  return {
    html: cleaned,
    headings,
    wordCount,
    estimatedMinutes,
  };
}
