'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { BookOpen } from 'lucide-react';

interface BlogCoverImageProps {
  src: string | null;
  alt: string;
  title: string;
  categoryName?: string | null;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

export default function BlogCoverImage({
  src,
  alt,
  title,
  categoryName,
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px',
  className = '',
}: BlogCoverImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-neutral-100 via-teal-50/60 to-neutral-200 dark:from-neutral-900 dark:via-teal-950/40 dark:to-neutral-950 flex flex-col justify-between p-5 select-none ${className}`}
      >
        <div className="flex items-center justify-between text-xs text-teal-700 dark:text-teal-400">
          <span className="font-medium">{categoryName || 'مجله تخصصی تنخور'}</span>
          <BookOpen className="w-4 h-4 shrink-0 opacity-80" />
        </div>
        <p className="text-sm sm:text-base font-bold text-neutral-800 dark:text-neutral-200 line-clamp-2 leading-snug">
          {title}
        </p>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover transition-transform duration-300 group-hover:scale-[1.02] ${className}`}
    />
  );
}
