import React from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { InternalDoubleCtaSection, InternalStickyBar } from '@/components/InternalConversionBar';
import BlogPostsExplorer from './BlogPostsExplorer';
import type { BlogCategory, BlogPost } from '@/lib/blogTypes';

interface BlogIndexViewProps {
  posts: BlogPost[];
  categories: BlogCategory[];
  total: number;
  activeCategory?: BlogCategory | null;
  fetchError?: boolean;
}

export default function BlogIndexView({
  posts,
  categories,
  total,
  activeCategory,
  fetchError = false,
}: BlogIndexViewProps) {
  return (
    <>
      <Navbar />

      <main className="overflow-x-hidden min-h-screen bg-white dark:bg-[#0a0a0a] text-neutral-900 dark:text-neutral-100">
        {/* Breadcrumb */}
        <section className="pt-28 pb-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-950/40 text-xs text-neutral-500">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto whitespace-nowrap">
            <Link href="/" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
              صفحه اصلی
            </Link>
            <ChevronLeft className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            {activeCategory ? (
              <>
                <Link href="/blog" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
                  بلاگ تنخور
                </Link>
                <ChevronLeft className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                <span className="text-teal-600 dark:text-teal-400 font-semibold">
                  {activeCategory.name}
                </span>
              </>
            ) : (
              <span className="text-teal-600 dark:text-teal-400 font-semibold">بلاگ تنخور</span>
            )}
          </div>
        </section>

        {/* Editorial Header */}
        <section className="pt-12 pb-10 sm:pt-16 sm:pb-12 border-b border-neutral-200 dark:border-neutral-800 bg-gradient-to-b from-teal-950/5 via-white to-white dark:from-teal-950/15 dark:via-[#0a0a0a] dark:to-[#0a0a0a]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-4">
            <p className="text-xs font-medium text-teal-600 dark:text-teal-400 tabular-nums">
              {activeCategory
                ? `دسته‌بندی تخصصی · ${total} مقاله منتشرشده`
                : 'مجله تخصصی مدیریت، انبارداری و فروش پوشاک'}
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white leading-tight [text-wrap:balance] max-w-3xl">
              {activeCategory ? activeCategory.name : 'بلاگ تخصصی تنخور'}
            </h1>

            <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 max-w-2xl leading-relaxed">
              {activeCategory?.description ||
                'راهنمای کاربردی انبارداری ماتریسی رنگ و سایز، حسابداری بوتیک و مزون، قیمت‌گذاری لباس و راهکارهای افزایش فروش در خرده‌فروشی و آنلاین‌شاپ پوشاک.'}
            </p>
          </div>
        </section>

        {/* Content Area */}
        <section className="py-10 sm:py-14 max-w-6xl mx-auto px-4 sm:px-6">
          <BlogPostsExplorer
            posts={posts}
            categories={categories}
            activeCategorySlug={activeCategory?.slug}
            fetchError={fetchError}
          />
        </section>

        <InternalDoubleCtaSection categoryName="بلاگ و مدیریت پوشاک" />
      </main>

      <Footer />
      <InternalStickyBar />
    </>
  );
}
