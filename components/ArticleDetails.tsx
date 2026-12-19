"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, UserRound } from "lucide-react";
import { useArticleBySlug } from "@/hooks/useArticles";
import { getArticleImageUrl } from "@/services/articleService";

function formatArticleDate(value?: string | null) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("fa-IR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function ArticleDetails({ slug }: { slug: string }) {
  const { data: article, isLoading, isError } = useArticleBySlug(slug);

  if (isLoading) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8" dir="rtl">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-100" />
        <div className="mt-5 h-12 w-full animate-pulse rounded-lg bg-slate-100" />
        <div className="mt-4 h-5 w-64 animate-pulse rounded-lg bg-slate-100" />
        <div className="mt-8 aspect-[16/9] animate-pulse rounded-3xl bg-slate-100" />
        <div className="mt-8 space-y-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-4 w-full animate-pulse rounded bg-slate-100" />
          ))}
        </div>
      </main>
    );
  }

  if (isError || !article) {
    return (
      <main className="mx-auto flex min-h-[50vh] w-full max-w-4xl flex-col items-center justify-center px-4 text-center" dir="rtl">
        <h1 className="text-2xl font-black text-slate-900">مقاله پیدا نشد</h1>
        <p className="mt-3 text-sm text-slate-500">
          این مقاله حذف شده یا هنوز منتشر نشده است.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
        >
          <ArrowRight className="size-4" /> بازگشت به فروشگاه
        </Link>
      </main>
    );
  }

  const content = article.content ?? "";
  const isHtml = /<\/?[a-z][\s\S]*>/i.test(content);
  const imageUrl = getArticleImageUrl(article.image);
  const isRemoteImage = /^https?:\/\//i.test(imageUrl);
  const publishedAt = formatArticleDate(article.publishedAt ?? article.createdAt);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-20 pt-10 sm:px-6 lg:px-8" dir="rtl">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-bold text-rose-600"
      >
        <ArrowRight className="size-4" /> بازگشت به فروشگاه
      </Link>

      <header className="mt-6">
        {article.categories?.[0]?.title ? (
          <span className="inline-flex rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">
            {article.categories[0].title}
          </span>
        ) : null}
        <h1 className="mt-4 text-2xl font-black leading-10 text-slate-900 sm:text-4xl sm:leading-[1.35]">
          {article.title}
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
          {article.shortDescription}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-4 border-y border-slate-100 py-4 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-4" /> {publishedAt}
          </span>
          {article.authorName ? (
            <span className="flex items-center gap-1.5">
              <UserRound className="size-4" /> {article.authorName}
            </span>
          ) : null}
        </div>
      </header>

      {imageUrl ? (
        <div className="relative mt-7 aspect-[16/9] overflow-hidden rounded-3xl bg-slate-100">
          <Image
            src={imageUrl}
            alt={article.title}
            fill
            priority
            unoptimized={isRemoteImage}
            referrerPolicy={isRemoteImage ? "no-referrer" : undefined}
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
        </div>
      ) : null}

      {content ? (
        isHtml ? (
          <div
            className="mt-8 text-sm leading-8 text-slate-600 [&_a]:font-bold [&_a]:text-rose-600 [&_blockquote]:border-r-4 [&_blockquote]:border-rose-200 [&_blockquote]:pr-4 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-black [&_h2]:text-slate-900 [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-slate-900 [&_img]:my-6 [&_img]:rounded-2xl [&_ol]:list-decimal [&_ol]:pr-5 [&_p]:mt-4 [&_ul]:list-disc [&_ul]:pr-5"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        ) : (
          <div className="mt-8 whitespace-pre-line text-sm leading-8 text-slate-600">
            {content}
          </div>
        )
      ) : null}
    </main>
  );
}
