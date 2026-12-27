"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useArticles } from "@/hooks/useArticles";
import { getArticleImageUrl } from "@/services/articleService";
import { Button } from "@/components/ui/button";

export default function ArticlesPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useArticles({
    PageNumber: page,
    PageSize: 12,
  });

  const articles = (data?.list ?? []).filter((a) => a.isPublish);
  const pagination = data?.pagination;

  return (
    <main className="mx-auto max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8" dir="rtl">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900">مقالات</h1>
        <p className="mt-2 text-sm text-slate-500">
          آخرین مقالات و آموزش‌های فروشگاه
        </p>
      </div>

      {isLoading ? (
        <div className="flex h-56 items-center justify-center">
          <div className="text-center">
            <div className="inline-block size-8 animate-spin rounded-full border-4 border-rose-600 border-t-transparent" />
            <p className="mt-2 text-slate-500">در حال دریافت مقالات...</p>
          </div>
        </div>
      ) : error ? (
        <div className="flex h-56 flex-col items-center justify-center gap-3 text-center">
          <p className="text-red-600">{(error as Error).message}</p>
          <Button variant="outline" onClick={() => refetch()}>
            تلاش مجدد
          </Button>
        </div>
      ) : articles.length === 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center text-slate-500">
          مقاله‌ای برای نمایش وجود ندارد.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => {
            const imageUrl = getArticleImageUrl(article.image);
            return (
              <Link
                key={article.id}
                href={`/articles/${encodeURIComponent(article.slug)}`}
                className="group overflow-hidden rounded-2xl border border-slate-100 bg-white transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative aspect-[16/10] bg-slate-100">
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={article.title}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-slate-400">
                      بدون تصویر
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    {article.publishedAt && (
                      <span>
                        {new Date(article.publishedAt).toLocaleDateString(
                          "fa-IR",
                        )}
                      </span>
                    )}
                    {article.authorName && <span>• {article.authorName}</span>}
                  </div>
                  <h2 className="mt-3 line-clamp-2 text-lg font-bold text-slate-900 group-hover:text-rose-600">
                    {article.title}
                  </h2>
                  {article.shortDescription && (
                    <p className="mt-2 line-clamp-3 text-sm leading-7 text-slate-500">
                      {article.shortDescription}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            قبلی
          </Button>
          <span className="text-sm text-slate-500">
            صفحه {pagination.pageNumber} از {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            بعدی
          </Button>
        </div>
      )}
    </main>
  );
}
