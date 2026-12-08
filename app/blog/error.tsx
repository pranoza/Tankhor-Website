'use client';

import React from 'react';
import Link from 'next/link';
import { RefreshCw, ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function BlogError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <>
      <Navbar />
      <main className="min-h-[75vh] bg-white dark:bg-[#0a0a0a] text-neutral-900 dark:text-neutral-100 flex items-center justify-center px-4 pt-28 pb-16">
        <div className="max-w-md w-full p-8 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 text-center space-y-5">
          <h1 className="text-xl font-extrabold text-neutral-900 dark:text-white">
            دریافت اطلاعات بلاگ با تاخیر مواجه شد
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            اتصال موقت به سرور مقالات برقرار نشد. لطفاً دوباره تلاش کنید.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>تلاش مجدد</span>
            </button>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>بازگشت به بلاگ</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
