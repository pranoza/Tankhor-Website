import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { unstable_noStore as noStore } from 'next/cache';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BlogIndexView from '@/components/blog/BlogIndexView';
import {
  getBlogCategories,
  getBlogCategoryBySlugResult,
  getPublishedBlogPosts,
  isBuildPhase,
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
  let category = categories.find((cat) => cat.slug === slug) ?? null;
  if (!category) {
    const res = await getBlogCategoryBySlugResult(slug);
    if (res.status === 'error') {
      return {
        title: 'بلاگ تخصصی تنخور',
        robots: { index: false, follow: true },
      };
    }
    if (res.status === 'ok') {
      category = res.category;
    }
  }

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
  let categoryFetchError = false;

  if (!category) {
    const res = await getBlogCategoryBySlugResult(slug);
    if (res.status === 'ok') {
      category = res.category;
    } else if (res.status === 'error') {
      categoryFetchError = true;
    }
  }

  if (!category && postsResult.posts[0]?.category?.slug === slug) {
    category = postsResult.posts[0].category;
    categoryFetchError = false;
  }

  if (!category && (categoryFetchError || postsResult.isError)) {
    if (!isBuildPhase()) {
      noStore();
    }
    return (
      <>
        <Navbar />
        <main className="min-h-[75vh] bg-white dark:bg-[#0a0a0a] text-neutral-900 dark:text-neutral-100 flex items-center justify-center px-4 pt-28 pb-16">
          <div className="max-w-md w-full p-8 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 text-center space-y-5">
            <h1 className="text-xl font-extrabold text-neutral-900 dark:text-white">
              بارگذاری موقت دسته‌بندی با تاخیر مواجه شد
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              ارتباط با سرور مقالات موقتاً برقرار نشد. لطفاً دوباره تلاش کنید.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href={`/blog/category/${encodeURIComponent(slug)}`}
                className="px-5 py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold hover:opacity-90 transition-opacity"
              >
                تلاش مجدد
              </Link>
              <Link
                href="/blog"
                className="px-5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                بازگشت به بلاگ
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!category) {
    notFound();
  }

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
        fetchError={Boolean(postsResult.isError)}
      />
    </>
  );
}
