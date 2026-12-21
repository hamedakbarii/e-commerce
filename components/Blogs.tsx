"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  CalendarDays,
  Lightbulb,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import ShowAllLink from "@/components/ShowAllLink";
import { useArticles } from "@/hooks/useArticles";
import { getArticleImageUrl } from "@/services/articleService";

const postStyles = [
  { icon: Lightbulb, color: "bg-amber-50 text-amber-600" },
  { icon: ShieldCheck, color: "bg-rose-50 text-rose-600" },
  { icon: Sparkles, color: "bg-violet-50 text-violet-600" },
];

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

export default function Blogs() {
  const { data, isLoading } = useArticles({ PageSize: 3 });
  const articles = (data?.list ?? [])
    .filter((article) => article.isPublish)
    .slice(0, 4);

  if (!isLoading && articles.length === 0) return null;

  return (
    <section
      className="mx-auto w-full max-w-7xl px-4 pb-24 pt-4 sm:px-6 lg:px-8"
      dir="rtl"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-sm font-bold text-rose-600">مجله خبری</span>
          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
            برای یک انتخاب بهتر بخوانید
          </h2>
        </div>

        <ShowAllLink href="/articles" />
      </div>
      <div className="grid gap-5 md:grid-cols-4">
        {isLoading
          ? Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-72 animate-pulse rounded-3xl border border-slate-200 bg-white"
              />
            ))
          : articles.map((article, index) => {
              const style = postStyles[index % postStyles.length];
              const Icon = style.icon;
              const categoryName = article.categories?.[0]?.title;
              const imageUrl = getArticleImageUrl(article.image);
              const isRemoteImage = /^https?:\/\//i.test(imageUrl);
              const publishedAt = formatArticleDate(
                article.publishedAt ?? article.createdAt,
              );

              return (
                <article
                  key={article.id}
                  className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5"
                >
                  {imageUrl ? (
                    <div className="relative mb-5 aspect-[16/9] overflow-hidden rounded-2xl bg-slate-100">
                      <Image
                        src={imageUrl}
                        alt={article.title}
                        fill
                        unoptimized={isRemoteImage}
                        referrerPolicy={
                          isRemoteImage ? "no-referrer" : undefined
                        }
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div
                      className={`flex size-12 items-center justify-center rounded-2xl ${style.color}`}
                    >
                      <Icon className="size-6" />
                    </div>
                  )}
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                    <CalendarDays className="size-4" />
                    <span>{publishedAt}</span>
                    {categoryName ? (
                      <>
                        <span className="text-slate-300">·</span>
                        <span>{categoryName}</span>
                      </>
                    ) : null}
                  </div>
                  <h3 className="mt-3 text-lg font-extrabold leading-8 text-slate-900">
                    {article.title}
                  </h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-500">
                    {article.shortDescription}
                  </p>
                  <Link
                    href={`/articles/${encodeURIComponent(article.slug)}`}
                    className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-bold text-rose-600"
                  >
                    مطالعه مطلب{" "}
                    <ArrowLeft className="size-4 transition group-hover:-translate-x-1" />
                  </Link>
                </article>
              );
            })}
      </div>
    </section>
  );
}
