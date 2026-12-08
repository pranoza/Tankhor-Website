import React from 'react';
import type { Metadata } from 'next';
import { unstable_noStore as noStore } from 'next/cache';
import BlogIndexView from '@/components/blog/BlogIndexView';
import { getBlogCategories, getPublishedBlogPosts, isBuildPhase } from '@/lib/directus';

export const revalidate = 300;

export function generateMetadata(): Metadata {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tankhor.com').replace(/\/$/, '');
  const canonicalUrl = `${siteUrl}/blog`;

  const title = 'بلاگ تخصصی مدیریت، حسابداری و انبارداری پوشاک | تنخور';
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

export default async function BlogPage() {
  const [postsResult, categories] = await Promise.all([
    getPublishedBlogPosts({
      page: 1,
      limit: 50,
    }),
    getBlogCategories(),
  ]);

  if (postsResult.isError && !isBuildPhase()) {
    noStore();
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
        total={postsResult.total}
        fetchError={Boolean(postsResult.isError)}
      />
    </>
  );
}
