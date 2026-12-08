import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BlogIndexView from '@/components/blog/BlogIndexView';
import {
  getBlogCategories,
  getBlogCategoryBySlug,
  getPublishedBlogPosts,
} from '@/lib/directus';

export const revalidate = 300;
export const dynamicParams = true;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

function safeDecodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

export async function generateStaticParams() {
  const categories = await getBlogCategories();
  return categories.map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = safeDecodeSlug(rawSlug);
  const categories = await getBlogCategories();
  const category =
    categories.find((cat) => cat.slug === slug) ?? (await getBlogCategoryBySlug(slug));

  if (!category) {
    return {
      title: 'دسته‌بندی یافت نشد | بلاگ تنخور',
    };
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tankhor.com').replace(/\/$/, '');
  const canonicalUrl = `${siteUrl}/blog/category/${category.slug}`;

  const title = category.seo_title || `${category.name} | بلاگ تخصصی تنخور`;
  const description =
    category.seo_description ||
    category.description ||
    `جدیدترین مقالات و آموزش‌های تخصصی درباره ${category.name} در بلاگ نرم‌افزار پوشاک تنخور.`;

  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'تنخور | TANKHOR',
      locale: 'fa_IR',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function BlogCategoryPage({ params }: CategoryPageProps) {
  const { slug: rawSlug } = await params;
  const slug = safeDecodeSlug(rawSlug);

  const [categories, postsResult] = await Promise.all([
    getBlogCategories(),
    getPublishedBlogPosts({
      page: 1,
      limit: 50,
      categorySlug: slug,
    }),
  ]);

  let category = categories.find((cat) => cat.slug === slug) ?? null;
  if (!category) {
    category = await getBlogCategoryBySlug(slug);
  }
  if (!category && postsResult.posts[0]?.category?.slug === slug) {
    category = postsResult.posts[0].category;
  }

  if (!category) {
    notFound();
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tankhor.com').replace(/\/$/, '');

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'صفحه اصلی',
        item: siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'بلاگ تنخور',
        item: `${siteUrl}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: category.name,
        item: `${siteUrl}/blog/category/${category.slug}`,
      },
    ],
  };

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: category.name,
    description:
      category.description || `مجموعه مقالات تخصصی ${category.name} در بلاگ تنخور`,
    url: `${siteUrl}/blog/category/${category.slug}`,
    inLanguage: 'fa-IR',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      <BlogIndexView
        posts={postsResult.posts}
        categories={categories}
        total={postsResult.total}
        activeCategory={category}
      />
    </>
  );
}
