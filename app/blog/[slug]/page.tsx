import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { unstable_noStore as noStore } from 'next/cache';
import { notFound, permanentRedirect } from 'next/navigation';
import { ChevronLeft, HelpCircle, Layers, ArrowUpLeft, User } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { InternalDoubleCtaSection, InternalStickyBar } from '@/components/InternalConversionBar';
import BlogCoverImage from '@/components/blog/BlogCoverImage';
import BlogPostCard from '@/components/blog/BlogPostCard';
import TableOfContents from '@/components/blog/TableOfContents';
import ShareArticleButton from '@/components/blog/ShareArticleButton';
import {
  formatPersianDate,
  getAllPublishedBlogSlugsForSitemap,
  getBlogPostBySlugResult,
  getBlogRedirectByOldSlug,
  getDirectusAssetUrl,
  getDirectusBaseUrl,
  getRelatedBlogPosts,
  isBuildPhase,
} from '@/lib/directus';
import { processArticleHtml } from '@/lib/htmlProcessor';
import { getBlogAssetProxyPath } from '@/lib/blogUtils';
import { featuresList, getFeatureBySlug, type FeatureDetail } from '@/data/featuresData';

export const revalidate = 300;
export const dynamicParams = true;

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllPublishedBlogSlugsForSitemap();
  return slugs.map((item) => ({ slug: item.slug }));
}

function safeDecodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = safeDecodeSlug(rawSlug);
  const lookup = await getBlogPostBySlugResult(slug);

  if (lookup.status === 'error') {
    return {
      title: 'بلاگ تخصصی تنخور',
      robots: { index: false, follow: true },
    };
  }

  if (lookup.status === 'not_found') {
    return {
      title: 'مقاله یافت نشد | بلاگ تنخور',
    };
  }

  const post = lookup.post;

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tankhor.com').replace(/\/$/, '');
  const articleUrl = `${siteUrl}/blog/${post.slug}`;
  const canonicalUrl = post.canonical_url?.trim() || articleUrl;
  const title = post.seo_title?.trim() || `${post.title} | بلاگ تنخور`;
  const description = post.seo_description?.trim() || post.excerpt;
  const ogImage = getDirectusAssetUrl(post.cover_image, { width: 1200, quality: 85, format: 'webp' });

  const keywords = [
    ...(post.focus_keyword ? [post.focus_keyword] : []),
    ...(Array.isArray(post.tags) ? post.tags : []),
    'تنخور',
    'نرم افزار حسابداری پوشاک',
  ];

  return {
    title,
    description,
    keywords,
    robots: post.noindex ? { index: false, follow: true } : { index: true, follow: true },
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: articleUrl,
      siteName: 'تنخور | TANKHOR',
      locale: 'fa_IR',
      type: 'article',
      publishedTime: post.published_at,
      modifiedTime: post.date_updated || post.published_at,
      authors: post.author?.name ? [post.author.name] : ['تیم تحریریه تنخور'],
      images: ogImage
        ? [
            {
              url: ogImage,
              width: 1200,
              height: 630,
              alt: post.cover_image_alt || post.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug: rawSlug } = await params;
  const slug = safeDecodeSlug(rawSlug);
  const lookup = await getBlogPostBySlugResult(slug);

  if (lookup.status === 'error') {
    if (!isBuildPhase()) {
      noStore();
    }
    return (
      <>
        <Navbar />
        <main className="min-h-[75vh] bg-white dark:bg-[#0a0a0a] text-neutral-900 dark:text-neutral-100 flex items-center justify-center px-4 pt-28 pb-16">
          <div className="max-w-md w-full p-8 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 text-center space-y-5">
            <h1 className="text-xl font-extrabold text-neutral-900 dark:text-white">
              بارگذاری موقت مقاله با تاخیر مواجه شد
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              ارتباط با سرور مقالات موقتاً برقرار نشد. لطفاً صفحه را دوباره بارگذاری کنید یا به فهرست مقالات برگردید.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href={`/blog/${encodeURIComponent(slug)}`}
                className="px-5 py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold hover:opacity-90 transition-opacity"
              >
                تلاش مجدد
              </Link>
              <Link
                href="/blog"
                className="px-5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                همه مقالات بلاگ
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (lookup.status === 'not_found') {
    const redirectRecord = await getBlogRedirectByOldSlug(slug);
    if (redirectRecord?.new_slug && redirectRecord.new_slug !== slug) {
      permanentRedirect(`/blog/${redirectRecord.new_slug}`);
    }
    notFound();
  }

  const post = lookup.post;

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tankhor.com').replace(/\/$/, '');
  const articleUrl = `${siteUrl}/blog/${post.slug}`;
  const coverPublicUrl = getDirectusAssetUrl(post.cover_image, {
    width: 1200,
    quality: 85,
    format: 'webp',
  });
  const coverUrl = getBlogAssetProxyPath(post.cover_image);
  const authorAvatarUrl = getBlogAssetProxyPath(post.author?.avatar);

  const { html: sanitizedHtml, headings, wordCount, estimatedMinutes } = processArticleHtml(
    post.content,
    getDirectusBaseUrl()
  );

  const readingMinutes = post.reading_time_minutes || estimatedMinutes;
  const formattedPublishedDate = formatPersianDate(post.published_at);
  const formattedUpdatedDate = post.date_updated ? formatPersianDate(post.date_updated) : '';

  const relatedPosts = await getRelatedBlogPosts(post.slug, post.category?.slug, 3);

  // Resolve related Tankhor features for high-value internal linking
  const rawFeatureSlugs = Array.isArray(post.related_feature_slugs)
    ? post.related_feature_slugs
    : [];
  let relatedFeatures = rawFeatureSlugs
    .map((s) => getFeatureBySlug(s))
    .filter((f): f is FeatureDetail => Boolean(f))
    .slice(0, 3);

  if (relatedFeatures.length === 0) {
    relatedFeatures = featuresList.slice(0, 2);
  }

  const validFaqs = Array.isArray(post.faqs)
    ? post.faqs.filter((item) => item?.question?.trim() && item?.answer?.trim())
    : [];

  // Structured Data (JSON-LD)
  const blogPostingSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.seo_description || post.excerpt,
    image: coverPublicUrl ? [coverPublicUrl] : [`${siteUrl}/logo-dark.png`],
    datePublished: post.published_at,
    dateModified: post.date_updated || post.published_at,
    wordCount,
    inLanguage: 'fa-IR',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    author: {
      '@type': post.author?.name ? 'Person' : 'Organization',
      name: post.author?.name || 'تیم تحریریه تنخور',
    },
    publisher: {
      '@type': 'Organization',
      name: 'تنخور | TANKHOR',
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/logo-dark.png`,
      },
    },
    keywords: [
      ...(post.focus_keyword ? [post.focus_keyword] : []),
      ...(Array.isArray(post.tags) ? post.tags : []),
    ].join(', '),
  };

  const breadcrumbItems = [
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
  ];

  if (post.category) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: post.category.name,
      item: `${siteUrl}/blog/category/${post.category.slug}`,
    });
  }

  breadcrumbItems.push({
    '@type': 'ListItem',
    position: breadcrumbItems.length + 1,
    name: post.title,
    item: articleUrl,
  });

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems,
  };

  const faqSchema =
    validFaqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: validFaqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <Navbar />

      <main className="overflow-x-hidden min-h-screen bg-white dark:bg-[#0a0a0a] text-neutral-900 dark:text-neutral-100">
        {/* Breadcrumb */}
        <section className="pt-28 pb-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-950/40 text-xs text-neutral-500">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto whitespace-nowrap">
            <Link href="/" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
              صفحه اصلی
            </Link>
            <ChevronLeft className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <Link href="/blog" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
              بلاگ تنخور
            </Link>
            {post.category && (
              <>
                <ChevronLeft className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                <Link
                  href={`/blog/category/${post.category.slug}`}
                  className="hover:text-neutral-900 dark:hover:text-white transition-colors"
                >
                  {post.category.name}
                </Link>
              </>
            )}
            <ChevronLeft className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <span className="text-teal-600 dark:text-teal-400 font-semibold truncate max-w-[260px] sm:max-w-md">
              {post.title}
            </span>
          </div>
        </section>

        {/* Article Header & Hero Cover */}
        <article className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-16">
          <header className="max-w-4xl mx-auto space-y-6">
            {/* Unboxed Metadata Line */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
              {post.category && (
                <>
                  <Link
                    href={`/blog/category/${post.category.slug}`}
                    className="font-semibold text-teal-600 dark:text-teal-400 hover:underline"
                  >
                    {post.category.name}
                  </Link>
                  <span aria-hidden="true">·</span>
                </>
              )}
              {formattedPublishedDate && (
                <>
                  <time dateTime={post.published_at}>{formattedPublishedDate}</time>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>{readingMinutes} دقیقه مطالعه</span>
              {formattedUpdatedDate && formattedUpdatedDate !== formattedPublishedDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>بروزرسانی: {formattedUpdatedDate}</span>
                </>
              )}
            </div>

            {/* H1 Title */}
            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-neutral-900 dark:text-white leading-[1.3] [text-wrap:balance]">
              {post.title}
            </h1>

            {/* Excerpt Lead */}
            <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-300 leading-relaxed font-normal">
              {post.excerpt}
            </p>

            {/* Author & Share Row */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center gap-3 pt-2">
                <div className="relative w-10 h-10 rounded-full overflow-hidden bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center shrink-0">
                  {authorAvatarUrl ? (
                    <BlogCoverImage
                      src={authorAvatarUrl}
                      alt={post.author?.name || 'نویسنده'}
                      title={post.author?.name || 'نویسنده'}
                      sizes="40px"
                    />
                  ) : (
                    <User className="w-4 h-4 text-neutral-500" />
                  )}
                </div>
                <div className="text-xs">
                  <p className="font-bold text-neutral-900 dark:text-white">
                    {post.author?.name || 'تیم تحریریه تنخور'}
                  </p>
                  <p className="text-neutral-500 dark:text-neutral-400">
                    {post.author?.role || 'تحلیلگر سیستم‌های مدیریت پوشاک'}
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <ShareArticleButton url={articleUrl} title={post.title} />
              </div>
            </div>

            {/* 16:9 Cover Media */}
            <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <BlogCoverImage
                src={coverUrl}
                alt={post.cover_image_alt || post.title}
                title={post.title}
                categoryName={post.category?.name}
                priority
                sizes="(max-width: 1024px) 100vw, 896px"
              />
            </div>
          </header>

          {/* Article Body + Sticky Sidebar */}
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Main Content */}
            <div className="lg:col-span-8 space-y-12 min-w-0">
              <div
                className="tankhor-prose prose prose-neutral dark:prose-invert prose-base sm:prose-lg max-w-none
                  prose-headings:font-extrabold prose-headings:tracking-tight
                  prose-a:text-teal-600 dark:prose-a:text-teal-400 prose-a:no-underline hover:prose-a:underline
                  prose-p:leading-[1.9] prose-li:leading-[1.85]
                  prose-strong:text-neutral-900 dark:prose-strong:text-white"
                dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
              />

              {/* Tags (Clean Typographic List) */}
              {Array.isArray(post.tags) && post.tags.length > 0 && (
                <div className="pt-6 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="font-semibold text-neutral-700 dark:text-neutral-300">برچسب‌ها:</span>
                  {post.tags.map((tag, index) => (
                    <React.Fragment key={tag}>
                      {index > 0 && <span aria-hidden="true">·</span>}
                      <span>{tag}</span>
                    </React.Fragment>
                  ))}
                </div>
              )}

              {/* Article FAQs */}
              {validFaqs.length > 0 && (
                <section className="pt-10 border-t border-neutral-200 dark:border-neutral-800 space-y-6">
                  <div className="flex items-center gap-2 text-neutral-900 dark:text-white">
                    <HelpCircle className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0" />
                    <h2 className="text-xl sm:text-2xl font-extrabold">پرسش‌های متداول این مقاله</h2>
                  </div>

                  <div className="space-y-4">
                    {validFaqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-xl bg-neutral-50 dark:bg-neutral-900/70 border border-neutral-200 dark:border-neutral-800 space-y-2"
                      >
                        <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white">
                          {faq.question}
                        </h3>
                        <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Author Bio Card */}
              {post.author?.bio && (
                <div className="p-6 rounded-2xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 flex items-start gap-4">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden bg-neutral-200 dark:bg-neutral-800 shrink-0 flex items-center justify-center">
                    {authorAvatarUrl ? (
                      <BlogCoverImage
                        src={authorAvatarUrl}
                        alt={post.author.name}
                        title={post.author.name}
                        sizes="48px"
                      />
                    ) : (
                      <User className="w-5 h-5 text-neutral-500" />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-sm font-bold text-neutral-900 dark:text-white">
                      درباره نویسنده: {post.author.name}
                    </p>
                    {post.author.role && (
                      <p className="text-xs text-teal-600 dark:text-teal-400">{post.author.role}</p>
                    )}
                    <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      {post.author.bio}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Sidebar */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <TableOfContents headings={headings} />

              {/* Internal Links to Commercial Feature Pages */}
              <div className="p-5 rounded-xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 dark:text-white pb-2.5 border-b border-neutral-200 dark:border-neutral-800">
                  <Layers className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>راهکارهای مرتبط در تنخور</span>
                </div>

                <div className="space-y-3">
                  {relatedFeatures.map((feature) => (
                    <Link
                      key={feature.slug}
                      href={`/features/${feature.slug}`}
                      className="block p-3.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-teal-500/60 transition-colors space-y-1 group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-neutral-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                          {feature.targetKeyword}
                        </span>
                        <ArrowUpLeft className="w-3.5 h-3.5 text-neutral-400 group-hover:text-teal-500 shrink-0" />
                      </div>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                        {feature.subtitle}
                      </p>
                    </Link>
                  ))}
                </div>

                <Link
                  href="/free-boutique-software"
                  className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-bold flex items-center justify-center hover:opacity-90 transition-opacity"
                >
                  دانلود رایگان نسخه دسکتاپ
                </Link>
              </div>
            </aside>
          </div>
        </article>

        {/* Related Articles */}
        {relatedPosts.length > 0 && (
          <section className="py-14 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white">
                    مقالات مرتبط
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    مطالب تکمیلی برای مدیریت حرفه‌ای‌تر فروشگاه و انبار پوشاک
                  </p>
                </div>
                <Link
                  href="/blog"
                  className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>همه مقالات</span>
                  <ChevronLeft className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedPosts.map((rel) => (
                  <BlogPostCard key={rel.id} post={rel} />
                ))}
              </div>
            </div>
          </section>
        )}

        <InternalDoubleCtaSection categoryName={post.category?.name || 'فروشگاه پوشاک'} />
      </main>

      <Footer />
      <InternalStickyBar />
    </>
  );
}
