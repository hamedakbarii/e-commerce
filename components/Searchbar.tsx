"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";

const popularSearches = ["موبایل", "لپ‌تاپ", "هدفون", "ساعت هوشمند"];

const Searchbar = () => {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const router = useRouter();

  const submitQuery = (value: string) => {
    const normalizedQuery = value.trim();
    if (!normalizedQuery) return;

    setIsFocused(false);
    router.push(`/products?q=${encodeURIComponent(normalizedQuery)}`);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitQuery(query);
  };

  return (
    <div
      className="relative w-full"
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsFocused(false);
        }
      }}
    >
      <form
        onSubmit={handleSubmit}
        role="search"
        className="group relative w-full"
      >
        <Search className="pointer-events-none absolute right-4 top-1/2 z-10 size-5 -translate-y-1/2 text-slate-400 transition group-focus-within:text-rose-600" />
        <input
          dir="rtl"
          type="search"
          placeholder="جستجو در بین محصولات..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-12 w-full appearance-none rounded-xl border border-transparent bg-[#f1f2f4] pr-12 pl-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-rose-200 focus:bg-white focus:ring-4 focus:ring-rose-50 [&::-webkit-search-cancel-button]:hidden"
          aria-label="جستجوی محصولات"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute left-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            aria-label="پاک کردن عبارت جستجو"
          >
            <X className="size-4" />
          </button>
        )}
      </form>

      {isFocused && (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-50 rounded-2xl border border-rose-100 bg-white p-4 shadow-2xl shadow-slate-900/10">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-black text-slate-700">
              {query.trim() ? "جستجوی عبارت" : "جستجوهای محبوب"}
            </span>
            {query.trim() && (
              <button
                type="button"
                onClick={() => submitQuery(query)}
                className="text-xs font-bold text-rose-600"
              >
                مشاهده نتایج
              </button>
            )}
          </div>

          {query.trim() ? (
            <button
              type="button"
              onClick={() => submitQuery(query)}
              className="mt-3 flex w-full items-center gap-3 rounded-xl bg-rose-50 px-4 py-3 text-right text-sm font-bold text-slate-700 transition hover:bg-rose-100"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-rose-600">
                <Search className="size-4" />
              </span>
              جستجو برای «{query.trim()}»
            </button>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {popularSearches.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => {
                    setQuery(item);
                    submitQuery(item);
                  }}
                  className="rounded-lg border border-slate-100 bg-[#fffafb] px-3 py-2 text-xs text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Searchbar;
