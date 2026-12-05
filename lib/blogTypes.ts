export interface BlogCategory {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  sort?: number | null;
}

export interface BlogAuthor {
  id: string;
  name: string;
  slug?: string | null;
  role?: string | null;
  bio?: string | null;
  avatar?: string | { id: string } | null;
}

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogPost {
  id: string;
  status: 'published' | 'draft' | 'archived';
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image?: string | { id: string; width?: number | null; height?: number | null } | null;
  cover_image_alt?: string | null;
  published_at: string;
  date_updated?: string | null;
  reading_time_minutes?: number | null;
  is_featured?: boolean | null;
  category?: BlogCategory | null;
  author?: BlogAuthor | null;
  tags?: string[] | null;
  related_feature_slugs?: string[] | null;
  faqs?: BlogFaqItem[] | null;
  seo_title?: string | null;
  seo_description?: string | null;
  canonical_url?: string | null;
  focus_keyword?: string | null;
  noindex?: boolean | null;
}

export interface BlogRedirect {
  id: string;
  old_slug: string;
  new_slug: string;
  status_code?: number | null;
}

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}
