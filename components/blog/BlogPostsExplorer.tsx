'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import type { BlogCategory, BlogPost } from '@/lib/blogTypes';
import BlogPostCard from './BlogPostCard';

interface BlogPostsExplorerProps {
  posts: BlogPost[];
  categories: BlogCategory[];
  activeCategorySlug?: string;
  fetchError?: boolean;
}

const POSTS_PER_PAGE = 9;

export default function BlogPostsExplorer({
  posts,
  categories,
  activeCategorySlug,
  fetchError = false,
}: BlogPostsExplorerProps) {
  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredPosts = useMemo(() => {
    if (!normalizedQuery) return posts;
    return posts.filter((post) => {
      const haystack = [
        post.title,
        post.excerpt,
        post.focus_keyword,
        post.category?.name,
        ...(Array.isArray(post.tags) ? post.tags : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [posts, normalizedQuery]);

  const isFiltered = Boolean(activeCategorySlug || normalizedQuery);
  const showFeaturedLayout = !isFiltered && currentPage === 1 && filteredPosts.length > 0;

  const totalPages = useMemo(() => {
    if (showFeaturedLayout) {
      const remaining = Math.max(0, filteredPosts.length - 1);
      return Math.max(1, 1 + Math.ceil(remaining / POSTS_PER_PAGE));
    }
    return Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  }, [filteredPosts.length, showFeaturedLayout]);

  const safePage = Math.min(currentPage, totalPages);

  const { featuredPost, gridPosts } = useMemo(() => {
    if (showFeaturedLayout) {
      return {
        featuredPost: filteredPosts[0],
        gridPosts: filteredPosts.slice(1, 1 + POSTS_PER_PAGE),
      };
    }

    if (!isFiltered && safePage > 1) {
      const start = 1 + (safePage - 1) * POSTS_PER_PAGE;
      return {
        featuredPost: null,
        gridPosts: filteredPosts.slice(start, start + POSTS_PER_PAGE),
      };
    }

    const start = (safePage - 1) * POSTS_PER_PAGE;
    return {
      featuredPost: null,
      gridPosts: filteredPosts.slice(start, start + POSTS_PER_PAGE),
    };
  }, [filteredPosts, isFiltered, safePage, showFeaturedLayout]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-10">
      {/* Category Navigation & Instant Search Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <nav
          aria-label="دسته‌بندی مقالات"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
        >
          <Link
            href="/blog"
            className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              !activeCategorySlug
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-semibold'
                : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800'
            }`}
          >
            همه مقالات
          </Link>

          {categories.map((cat) => {
            const isActive = activeCategorySlug === cat.slug;
            return (
              <Link
                key={cat.id}
                href={`/blog/category/${cat.slug}`}
                prefetch={false}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-semibold'
                    : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800'
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </nav>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-neutral-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="جستجو در مقالات..."
            aria-label="جستجو در مقالات"
            className="w-full h-10 pr-9 pl-9 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:border-teal-500 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => handleQueryChange('')}
              aria-label="پاک کردن جستجو"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {normalizedQuery && (
        <div className="flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400 tabular-nums">
          <span>
            نتایج جستجو برای «<strong className="text-neutral-900 dark:text-white">{query.trim()}</strong>»: {filteredPosts.length} مقاله
          </span>
          <button
            type="button"
            onClick={() => handleQueryChange('')}
            className="text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
          >
            نمایش همه مقالات
          </button>
        </div>
      )}

      {filteredPosts.length === 0 ? (
        <div className="p-10 sm:p-14 rounded-2xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center mx-auto text-teal-600 dark:text-teal-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
              {normalizedQuery
                ? 'مقاله‌ای مطابق با جستجوی شما پیدا نشد'
                : fetchError
                  ? 'دریافت موقت مقالات با تاخیر مواجه شد'
                  : 'هنوز مقاله‌ای منتشر نشده است'}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {normalizedQuery
                ? 'کلیدواژه دیگری را امتحان کنید یا به فهرست کامل مقالات برگردید.'
                : fetchError
                  ? 'ارتباط با سرور مقالات موقتاً برقرار نشد. لطفاً چند لحظه بعد صفحه را دوباره بارگذاری کنید.'
                  : 'پس از انتشار اولین مقاله با وضعیت published در دایرکتوس، مطالب به‌صورت خودکار در این بخش نمایش داده می‌شوند.'}
            </p>
          </div>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {normalizedQuery ? (
              <button
                type="button"
                onClick={() => handleQueryChange('')}
                className="px-5 py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold transition-colors cursor-pointer"
              >
                پاک کردن جستجو
              </button>
            ) : fetchError ? (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold transition-colors cursor-pointer"
              >
                بارگذاری مجدد صفحه
              </button>
            ) : activeCategorySlug ? (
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

          {totalPages > 1 && (
            <nav
              aria-label="صفحه‌بندی مقالات"
              className="pt-6 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs tabular-nums"
            >
              <span className="text-neutral-500 dark:text-neutral-400">
                صفحه {safePage} از {totalPages}
              </span>

              <div className="flex items-center gap-2">
                {safePage > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage(safePage - 1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 font-medium transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span>صفحه قبل</span>
                  </button>
                )}

                {safePage < totalPages && (
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage(safePage + 1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    <span>صفحه بعد</span>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
