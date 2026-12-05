import React from 'react';
import type { Metadata } from 'next';
import BlogIndexView from '@/components/blog/BlogIndexView';
import { getBlogCategories, getPublishedBlogPosts } from '@/lib/directus';

export const revalidate = 300;

interface BlogPageProps {
  searchParams: Promise<{ page?: string; q?: string }>;
}

export async function generateMetadata({ searchParams }: BlogPageProps): Promise<Metadata> {
  const { page: rawPage, q } = await searchParams;
  const page = Math.max(1, Number(rawPage) || 1);
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tankhor.com').replace(/\/$/, '');
  const canonicalUrl = page > 1 ? `${siteUrl}/blog?page=${page}` : `${siteUrl}/blog`;

  const title =
    page > 1
      ? `بلاگ تخصصی مدیریت و حسابداری پوشاک - صفحه ${page} | تنخور`
      : 'بلاگ تخصصی مدیریت، حسابداری و انبارداری پوشاک | تنخور';

  const description =
    'مقالات کاربردی درباره انبارداری ماتریسی رنگ و سایز، حسابداری بوتیک و مزون، مدیریت تولیدی لباس، قیمت‌گذاری پوشاک و افزایش فروش آنلاین‌شاپ.';

  return {
    title,
    description,
    keywords: [
      'بلاگ تنخور',
      'آموزش حسابداری پوشاک',
      'آموزش انبارداری بوتیک',
      'مدیریت فروشگاه لباس',
      'نرم افزار حسابداری مزون',
      'مدیریت رنگ و سایز پوشاک',
    ],
    robots: q ? { index: false, follow: true } : { index: true, follow: true },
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

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { page: rawPage, q } = await searchParams;
  const currentPage = Math.max(1, Number(rawPage) || 1);
  const searchQuery = q?.trim() || '';

  const [postsResult, categories] = await Promise.all([
    getPublishedBlogPosts({
      page: currentPage,
      limit: 10,
      searchQuery,
    }),
    getBlogCategories(),
  ]);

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
    ],
  };

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'بلاگ تخصصی تنخور',
    description:
      'راهنمای تخصصی حسابداری، انبارداری و مدیریت فروشگاه‌های پوشاک، بوتیک، مزون و تولیدی لباس.',
    url: `${siteUrl}/blog`,
    inLanguage: 'fa-IR',
    publisher: {
      '@type': 'Organization',
      name: 'تنخور | TANKHOR',
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/logo-dark.png`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />

      <BlogIndexView
        posts={postsResult.posts}
        categories={categories}
        currentPage={postsResult.page}
        totalPages={postsResult.totalPages}
        total={postsResult.total}
        searchQuery={searchQuery}
      />
    </>
  );
}
