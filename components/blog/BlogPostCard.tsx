import React from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import type { BlogPost } from '@/lib/blogTypes';
import { formatPersianDate, getDirectusAssetUrl } from '@/lib/directus';
import BlogCoverImage from './BlogCoverImage';

interface BlogPostCardProps {
  post: BlogPost;
  featured?: boolean;
}

export default function BlogPostCard({ post, featured = false }: BlogPostCardProps) {
  const coverUrl = getDirectusAssetUrl(post.cover_image, {
    width: featured ? 1200 : 720,
    quality: 82,
    format: 'webp',
  });
  const formattedDate = formatPersianDate(post.published_at);
  const readingMinutes = post.reading_time_minutes || 4;
  const categoryName = post.category?.name || 'مدیریت پوشاک';

  if (featured) {
    return (
      <article className="group rounded-2xl bg-white dark:bg-neutral-900/70 border border-neutral-200 dark:border-neutral-800 hover:border-teal-500/50 dark:hover:border-teal-500/40 transition-colors overflow-hidden">
        <Link
          href={`/blog/${post.slug}`}
          className="grid grid-cols-1 lg:grid-cols-12 items-stretch"
        >
          <div className="lg:col-span-7 relative aspect-[16/9] lg:aspect-auto lg:min-h-[340px] bg-neutral-100 dark:bg-neutral-950 overflow-hidden">
            <BlogCoverImage
              src={coverUrl}
              alt={post.cover_image_alt || post.title}
              title={post.title}
              categoryName={categoryName}
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
            />
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                <span className="font-semibold text-teal-600 dark:text-teal-400">
                  {categoryName}
                </span>
                {formattedDate && (
                  <>
                    <span aria-hidden="true">·</span>
                    <time dateTime={post.published_at}>{formattedDate}</time>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{readingMinutes} دقیقه مطالعه</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white leading-snug group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors [text-wrap:balance]">
                {post.title}
              </h2>

              <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed line-clamp-3">
                {post.excerpt}
              </p>
            </div>

            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs">
              <span className="text-neutral-600 dark:text-neutral-400 font-medium">
                {post.author?.name || 'تیم تحریریه تنخور'}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-teal-600 dark:text-teal-400">
                <span>مطالعه مقاله</span>
                <ChevronLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
              </span>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className="group rounded-2xl bg-white dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 hover:border-teal-500/50 dark:hover:border-teal-500/40 transition-colors overflow-hidden flex flex-col">
      <Link href={`/blog/${post.slug}`} className="flex flex-col flex-1">
        <div className="relative aspect-[16/10] w-full bg-neutral-100 dark:bg-neutral-950 overflow-hidden border-b border-neutral-100 dark:border-neutral-800">
          <BlogCoverImage
            src={coverUrl}
            alt={post.cover_image_alt || post.title}
            title={post.title}
            categoryName={categoryName}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
          />
        </div>

        <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
              <span className="font-medium text-teal-600 dark:text-teal-400">
                {categoryName}
              </span>
              {formattedDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <time dateTime={post.published_at}>{formattedDate}</time>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{readingMinutes} دقیقه</span>
            </div>

            <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white leading-snug group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors line-clamp-2 [text-wrap:balance]">
              {post.title}
            </h2>

            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed line-clamp-2">
              {post.excerpt}
            </p>
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs">
            <span className="text-neutral-500 dark:text-neutral-400 truncate max-w-[160px]">
              {post.author?.name || 'تحریریه تنخور'}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-teal-600 dark:text-teal-400 shrink-0">
              <span>ادامه مطلب</span>
              <ChevronLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
