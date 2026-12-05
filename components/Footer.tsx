'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguageAndTheme } from '@/context/LanguageAndThemeContext';
import { siteContent } from '@/data/content';
import { useDownloadLinks } from '@/hooks/useDownloadLinks';
import { Phone, Mail, Instagram, Linkedin, Send, Sparkles, Monitor, Apple, Smartphone, ShieldCheck, Database, Lock, Globe } from 'lucide-react';

export default function Footer() {
  const { language, openMacModal } = useLanguageAndTheme();
  const downloadLinks = useDownloadLinks();
  const isEn = language === 'en';

  return (
    <footer className="bg-black text-neutral-300 border-t border-neutral-800 pt-16 pb-12 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Vercel Bottom CTA Banner */}
        <div className="bg-neutral-900 p-8 sm:p-12 rounded-xl border border-neutral-800 text-center space-y-6">
          <div className="max-w-2xl mx-auto space-y-3">
            <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {language === 'fa'
                ? 'آماده‌اید انبارداری و فروش پوشاک خود را هوشمند کنید؟'
                : 'Ready to Modernize Your Apparel Inventory & POS?'}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed font-normal">
              {language === 'fa'
                ? 'آخرین نسخه ویندوز، مک و اندروید تنخور را با لینک مستقیم دانلود کنید و کارکرد ۱۰۰٪ آفلاین را تجربه نمایید.'
                : 'Download the latest Windows, Mac, and Android release directly and enjoy zero-latency offline performance.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={downloadLinks.windows_setup}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-md bg-white hover:bg-neutral-200 text-neutral-950 font-bold text-xs transition-all flex items-center gap-2"
            >
              <Monitor className="w-4 h-4 text-blue-600" />
              <span>{language === 'fa' ? 'دانلود نسخه ویندوز' : 'Download Windows App'}</span>
            </a>

            <a
              href="https://my.tankhor.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-md bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-teal-200" />
              <span>{language === 'fa' ? 'ورود به پنل ابری' : 'Web Panel'}</span>
            </a>
          </div>
        </div>

        {/* Vercel 5-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-neutral-800">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href={isEn ? '/en' : '/'} className="inline-block focus:outline-none">
              <Image
                src="/logo-light.png"
                alt="تنخور | TANKHOR"
                width={130}
                height={36}
                className="h-8 w-auto object-contain"
              />
            </Link>

            <p className="text-xs text-neutral-400 leading-relaxed max-w-sm font-normal">
              {siteContent.meta.description[language]}
            </p>

            <div className="pt-2 flex items-center gap-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://telegram.org"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800 transition-colors"
                aria-label="Telegram"
              >
                <Send className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3 font-caption-mono">
            <h4 className="text-[11px] font-bold text-white uppercase tracking-wider">
              {language === 'fa' ? 'بخش‌های سایت' : 'Navigation'}
            </h4>
            <ul className="space-y-2 text-xs">
              {(siteContent.footerQuickLinks || siteContent.navLinks).map((link) => {
                const targetHref = link.href.startsWith('#')
                  ? (isEn ? `/en${link.href}` : link.href)
                  : (isEn ? `/en${link.href}` : link.href);
                return (
                  <li key={link.id}>
                    <a
                      href={targetHref}
                      className="text-neutral-400 hover:text-white transition-colors"
                    >
                      {link.label[language]}
                    </a>
                  </li>
                );
              })}
              {!isEn && (
                <li>
                  <Link href="/blog" className="text-neutral-400 hover:text-white transition-colors">
                    بلاگ و راهنمای تخصصی
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Targeted Industry Landing Pages */}
          <div className="space-y-3 font-caption-mono">
            <h4 className="text-[11px] font-bold text-white uppercase tracking-wider">
              {language === 'fa' ? 'راهکارهای اصناف' : 'Industry Solutions'}
            </h4>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>
                <Link href={isEn ? '/en/boutique-accounting' : '/boutique-accounting'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'حسابداری بوتیک لباس' : 'Boutique Accounting'}
                </Link>
              </li>
              <li>
                <Link href={isEn ? '/en/maison-accounting' : '/maison-accounting'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'حسابداری و مدیریت مزون' : 'Maison Software'}
                </Link>
              </li>
              <li>
                <Link href={isEn ? '/en/apparel-manufacturing' : '/apparel-manufacturing'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'حسابداری تولیدی پوشاک' : 'Garment Manufacturing'}
                </Link>
              </li>
              <li>
                <Link href={isEn ? '/en/free-boutique-software' : '/free-boutique-software'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'دانلود حسابداری بوتیک رایگان' : 'Free Boutique App'}
                </Link>
              </li>
              <li className="pt-1 border-t border-neutral-800/80">
                <Link href={isEn ? '/en/features' : '/features'} className="text-teal-400 hover:underline font-semibold flex items-center gap-1">
                  <span>{language === 'fa' ? 'مشاهده همه قابلیت‌ها' : 'All Features'}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* 10 Feature Landing Pages Links */}
          <div className="space-y-3 font-caption-mono">
            <h4 className="text-[11px] font-bold text-white uppercase tracking-wider">
              {language === 'fa' ? 'قابلیت‌های تخصصی پوشاک' : 'Specialized Features'}
            </h4>
            <ul className="space-y-1.5 text-xs text-neutral-400">
              <li>
                <Link href={isEn ? '/en/features/apparel-inventory' : '/features/apparel-inventory'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'انبارداری پوشاک و کفش' : 'Apparel Inventory'}
                </Link>
              </li>
              <li>
                <Link href={isEn ? '/en/features/clothing-accounting' : '/features/clothing-accounting'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'حسابداری و صندوق بوتیک' : 'Retail POS & Accounting'}
                </Link>
              </li>
              <li>
                <Link href={isEn ? '/en/features/size-guide-engine' : '/features/size-guide-engine'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'راهنمای سایز هوشمند' : 'Smart Size-Finder'}
                </Link>
              </li>
              <li>
                <Link href={isEn ? '/en/features/digital-catalog' : '/features/digital-catalog'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'کاتالوگ دیجیتال اینستاگرام' : 'Digital Catalog'}
                </Link>
              </li>
              <li>
                <Link href={isEn ? '/en/features/barcode-printing' : '/features/barcode-printing'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'چاپ بارکد و لیبل زن' : 'Barcode & Label Printing'}
                </Link>
              </li>
              <li>
                <Link href={isEn ? '/en/features/woocommerce-sync' : '/features/woocommerce-sync'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'اتصال انبار به ووکامرس' : 'WooCommerce Sync'}
                </Link>
              </li>
              <li>
                <Link href={isEn ? '/en/features/landed-cost' : '/features/landed-cost'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'محاسبه Landed Cost' : 'Landed Cost Calculator'}
                </Link>
              </li>
              <li>
                <Link href={isEn ? '/en/features/apparel-analytics' : '/features/apparel-analytics'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'تحلیل فروش و سود پوشاک' : 'Apparel Sales Analytics'}
                </Link>
              </li>
              <li>
                <Link href={isEn ? '/en/features/treasury-and-cheques' : '/features/treasury-and-cheques'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'مدیریت چک صیادی و دخل' : 'Treasury & Cheques'}
                </Link>
              </li>
              <li>
                <Link href={isEn ? '/en/features/financial-integrations' : '/features/financial-integrations'} className="hover:text-white transition-colors">
                  {language === 'fa' ? 'اتصال سپیدار، هلو و مودیان' : 'Accounting Bridges'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Downloads (Directus API) */}
          <div className="space-y-3 font-caption-mono">
            <h4 className="text-[11px] font-bold text-white uppercase tracking-wider">
              {language === 'fa' ? 'دانلود مستقیم برنامه' : 'Direct Downloads'}
            </h4>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>
                <a
                  href={downloadLinks.windows_setup}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <Monitor className="w-3.5 h-3.5 text-blue-500" />
                  <span>{language === 'fa' ? 'نسخه ویندوز (Windows)' : 'Windows App'}</span>
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openMacModal}
                  className="hover:text-white transition-colors flex items-center gap-1.5 text-left rtl:text-right cursor-pointer"
                >
                  <Apple className="w-3.5 h-3.5 text-neutral-400" />
                  <span>{language === 'fa' ? 'نسخه مک (macOS)' : 'macOS App'}</span>
                </button>
              </li>
              <li>
                <a
                  href={downloadLinks.android_setup}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <Smartphone className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{language === 'fa' ? 'نسخه اندروید (APK)' : 'Android APK'}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-2 space-y-3 text-xs font-caption-mono">
            <h4 className="text-[11px] font-bold text-white uppercase tracking-wider">
              {language === 'fa' ? 'تماس و پشتیبانی' : 'Contact'}
            </h4>
            <div className="space-y-2 text-neutral-400">
              <a href="tel:02155416274" className="flex items-center gap-2 hover:text-white transition-colors">
                <Phone className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span className="font-en">021-55416274</span>
              </a>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span className="font-en">support@tankhor.com</span>
              </div>
              <p className="text-[11px] text-neutral-500 pt-1 leading-relaxed">
                {language === 'fa'
                  ? 'پشتیبانی فنی و فروش نرم‌افزار، شنبه تا چهارشنبه ۹ الی ۱۸'
                  : 'Technical & Sales support: Sat-Wed 9am to 6pm'}
              </p>
            </div>
          </div>

          {/* Technical Architecture & Security Badges */}
          <div className="lg:col-span-2 font-caption-mono flex items-start">
            <div className="p-3.5 rounded-xl bg-neutral-900/90 border border-neutral-800 space-y-2.5 w-full">
              <div className="flex items-center gap-2 pb-1.5 border-b border-neutral-800 text-teal-400 font-bold text-xs">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'fa'
                    ? 'امنیت، پایداری و معماری نرم‌افزار'
                    : 'Enterprise Security & Architecture'}
                </span>
              </div>
              <div className="space-y-2 text-[11px] text-neutral-300">
                <div className="flex items-center gap-2">
                  <Database className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>
                    {language === 'fa'
                      ? 'کارکرد ۱۰۰٪ آفلاین و محلی (پایگاه داده امن SQLite)'
                      : '100% Offline Resilience (Local SQLite DB)'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span>
                    {language === 'fa'
                      ? 'امنیت ابری و همگام‌سازی رمزنگاری‌شده'
                      : 'Cloud Security & Encrypted Sync'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>
                    {language === 'fa'
                      ? 'سازگاری چندپلتفرمی (ویندوز، مک، اندروید، وب)'
                      : 'Global Multi-Platform (Windows, Mac, Android, Web)'}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Vercel Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 font-caption-mono gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <p>
              © {new Date().getFullYear()} {language === 'fa' ? 'پلتفرم «تنخور | TANKHOR» - تمامی حقوق محفوظ است.' : 'Tankhor Apparel Platform.'}
            </p>
            <span className="text-neutral-700 hidden sm:inline">•</span>
            <Link
              href={isEn ? '/en/sitemap' : '/sitemap'}
              className="text-neutral-400 hover:text-teal-400 underline-offset-4 hover:underline transition-colors"
            >
              {language === 'fa' ? 'نقشه سایت (Sitemap)' : 'Sitemap'}
            </Link>
          </div>

          <div className="flex items-center gap-2 text-neutral-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px]">All systems operational</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
