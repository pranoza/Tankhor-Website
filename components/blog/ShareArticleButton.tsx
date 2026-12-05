'use client';

import React, { useState } from 'react';
import { Share2, Check } from 'lucide-react';

interface ShareArticleButtonProps {
  url: string;
  title: string;
}

export default function ShareArticleButton({ url, title }: ShareArticleButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      } catch {
        // Ignore clipboard errors if denied
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 transition-colors cursor-pointer"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span>لینک کپی شد</span>
        </>
      ) : (
        <>
          <Share2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span>اشتراک‌گذاری مقاله</span>
        </>
      )}
    </button>
  );
}
