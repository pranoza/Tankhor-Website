'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import type { BlogCategory } from '@/lib/blogTypes';

interface BlogFilterBarProps {
  categories: BlogCategory[];
  activeCategorySlug?: string;
  initialQuery?: string;
}

export default function BlogFilterBar({
  categories,
  activeCategorySlug,
  initialQuery = '',
}: BlogFilterBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    const base = activeCategorySlug ? `/blog/category/${activeCategorySlug}` : '/blog';
    if (trimmed) {
      router.push(`${base}?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push(base);
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    const base = activeCategorySlug ? `/blog/category/${activeCategorySlug}` : '/blog';
    router.push(base);
  };

  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-neutral-800">
      {/* Category Navigation Links */}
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

      {/* Search Form */}
      <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-72 shrink-0">
        <Search className="w-4 h-4 text-neutral-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جستجو در مقالات..."
          aria-label="جستجو در مقالات"
          className="w-full h-10 pr-9 pl-9 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:border-teal-500 transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="پاک کردن جستجو"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </form>
    </div>
  );
}
