import React from 'react';
import Link from 'next/link';
import { ChevronLeft, BookOpen, ChevronRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { InternalDoubleCtaSection, InternalStickyBar } from '@/components/InternalConversionBar';
import BlogFilterBar from './BlogFilterBar';
import BlogPostCard from './BlogPostCard';
import type { BlogCategory, BlogPost } from '@/lib/blogTypes';

interface BlogIndexViewProps {
  posts: BlogPost[];
  categories: BlogCategory[];
  currentPage: number;
  totalPages: number;
  total: number;
  activeCategory?: BlogCategory | null;
  searchQuery?: string;
}

export default function BlogIndexView({
  posts,
  categories,
  currentPage,
  totalPages,
  total,
  activeCategory,
  searchQuery = '',
}: BlogIndexViewProps) {
  const isFiltered = Boolean(activeCategory || searchQuery);
  const showFeaturedLayout = !isFiltered && currentPage === 1 && posts.length > 0;
  const featuredPost = showFeaturedLayout ? posts[0] : null;
  const gridPosts = showFeaturedLayout ? posts.slice(1) : posts;

  const basePath = activeCategory ? `/blog/category/${activeCategory.slug}` : '/blog';

  const buildPageHref = (pageNum: number) => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (pageNum > 1) params.set('page', String(pageNum));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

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
            <p className="text-xs font-medium text-teal-600 dark:text-teal-400">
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
        <section className="py-10 sm:py-14 max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <BlogFilterBar
            categories={categories}
            activeCategorySlug={activeCategory?.slug}
            initialQuery={searchQuery}
          />

          {searchQuery && (
            <div className="flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400 tabular-nums">
              <span>
                نتایج جستجو برای «<strong className="text-neutral-900 dark:text-white">{searchQuery}</strong>»: {total} مقاله
              </span>
              <Link href={basePath} className="text-teal-600 dark:text-teal-400 hover:underline">
                نمایش همه مقالات
              </Link>
            </div>
          )}

          {posts.length === 0 ? (
            <div className="p-10 sm:p-14 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center mx-auto text-teal-600 dark:text-teal-400">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                  {searchQuery ? 'مقاله‌ای مطابق با جستجوی شما پیدا نشد' : 'هنوز مقاله‌ای منتشر نشده است'}
                </h2>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {searchQuery
                    ? 'کلیدواژه دیگری را امتحان کنید یا به فهرست کامل مقالات برگردید.'
                    : 'پس از ساخت کالکشن‌های بلاگ در دایرکتوس و انتشار اولین مقاله با وضعیت published، مطالب به‌صورت خودکار در این بخش نمایش داده می‌شوند.'}
                </p>
              </div>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                {isFiltered ? (
                  <Link
                    href="/blog"
                    className="px-5 py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold transition-colors"
                  >
                    بازگشت به همه مقالات
                  </Link>
                ) : (
                  <Link
                    href="/features"
                    className="px-5 py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold transition-colors"
                  >
                    مشاهده امکانات تخصصی تنخور
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-10">
              {featuredPost && <BlogPostCard post={featuredPost} featured />}

              {gridPosts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {gridPosts.map((post) => (
                    <BlogPostCard key={post.id} post={post} />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <nav
                  aria-label="صفحه‌بندی مقالات"
                  className="pt-6 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs tabular-nums"
                >
                  <span className="text-neutral-500 dark:text-neutral-400">
                    صفحه {currentPage} از {totalPages}
                  </span>

                  <div className="flex items-center gap-2">
                    {currentPage > 1 && (
                      <Link
                        href={buildPageHref(currentPage - 1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 font-medium transition-colors"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                        <span>صفحه قبل</span>
                      </Link>
                    )}

                    {currentPage < totalPages && (
                      <Link
                        href={buildPageHref(currentPage + 1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold transition-opacity hover:opacity-90"
                      >
                        <span>صفحه بعد</span>
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </nav>
              )}
            </div>
          )}
        </section>

        <InternalDoubleCtaSection categoryName="بلاگ و مدیریت پوشاک" />
      </main>

      <Footer />
      <InternalStickyBar />
    </>
  );
}
