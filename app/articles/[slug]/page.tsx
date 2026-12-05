<<<<<<< HEAD
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleDetails from "@/components/ArticleDetails";

export const metadata: Metadata = {
  title: "مقاله",
  description: "مطالعه مقالات و راهنمای خرید فروشگاه آشاپ.",
};

export default async function ArticlePage({
=======
"use client";

import { use } from "react";
import Link from "next/link";
import { useArticleBySlug } from "@/hooks/useArticles";
import { getArticleImageUrl } from "@/services/articleService";
import { Button } from "@/components/ui/button";

export default function ArticleDetailPage({
>>>>>>> ca6d9f1e323156b6570ecf11a5827566d8825a7c
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
<<<<<<< HEAD
  const { slug } = await params;

  if (!slug) notFound();

  return <ArticleDetails slug={slug} />;
=======
  const { slug } = use(params);
  const { data: article, isLoading, error, refetch } = useArticleBySlug(slug);

  if (isLoading) {
    return (
      <main className="mx-auto max-w-4xl flex-1 px-4 py-10 sm:px-6" dir="rtl">
        <p className="text-slate-500">در حال دریافت مقاله...</p>
      </main>
    );
  }

  if (error || !article) {
    return (
      <main className="mx-auto max-w-4xl flex-1 px-4 py-10 sm:px-6" dir="rtl">
        <p className="text-red-600">
          {error instanceof Error ? error.message : "مقاله پیدا نشد."}
        </p>
        <Button variant="outline" className="mt-4" onClick={() => refetch()}>
          تلاش مجدد
        </Button>
      </main>
    );
  }

  const imageUrl = getArticleImageUrl(article.image);

  return (
    <main className="mx-auto max-w-4xl flex-1 px-4 py-10 sm:px-6" dir="rtl">
      <div className="mb-6 text-sm text-slate-500">
        <Link href="/articles" className="hover:text-rose-600">
          مقالات
        </Link>
        <span className="mx-2">/</span>
        <span className="text-slate-700">{article.title}</span>
      </div>

      <article className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
        {imageUrl && (
          <div className="aspect-[16/8] bg-slate-100">
            <img
              src={imageUrl}
              alt={article.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
            {article.publishedAt && (
              <span>
                {new Date(article.publishedAt).toLocaleDateString("fa-IR")}
              </span>
            )}
            {article.authorName && <span>نویسنده: {article.authorName}</span>}
            {article.categories?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {article.categories.map((c) => (
                  <span
                    key={c.categoryId}
                    className="rounded-full bg-rose-50 px-2 py-1 text-rose-700"
                  >
                    {c.title}
                  </span>
                ))}
              </div>
            )}
          </div>

          <h1 className="mt-4 text-2xl font-black text-slate-900 sm:text-3xl">
            {article.title}
          </h1>

          {article.shortDescription && (
            <p className="mt-4 text-base leading-8 text-slate-600">
              {article.shortDescription}
            </p>
          )}

          {article.content && (
            <div
              className="prose prose-slate mt-8 max-w-none leading-8 [&_img]:rounded-xl"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
          )}
        </div>
      </article>
    </main>
  );
>>>>>>> ca6d9f1e323156b6570ecf11a5827566d8825a7c
}
