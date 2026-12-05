"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useFaqs } from "@/hooks/useFaqs";
import { Button } from "@/components/ui/button";

export default function FaqPage() {
  const { data: faqs = [], isLoading, error, refetch } = useFaqs();
  const [openId, setOpenId] = useState<number | null>(null);

  return (
    <main className="mx-auto max-w-4xl flex-1 px-4 py-10 sm:px-6" dir="rtl">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-black text-slate-900">سوالات متداول</h1>
        <p className="mt-2 text-sm text-slate-500">
          پاسخ سوال‌های رایج درباره خرید و خدمات فروشگاه
        </p>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-slate-500">
          در حال دریافت سوالات...
        </div>
      ) : error ? (
        <div className="flex h-40 flex-col items-center justify-center gap-3">
          <p className="text-red-600">{(error as Error).message}</p>
          <Button variant="outline" onClick={() => refetch()}>
            تلاش مجدد
          </Button>
        </div>
      ) : faqs.length === 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center text-slate-500">
          سوالی ثبت نشده است.
        </div>
      ) : (
        <div className="space-y-3">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-right"
                  aria-expanded={isOpen}
                >
                  <span className="font-bold text-slate-900">{faq.question}</span>
                  <ChevronDown
                    className={`size-5 shrink-0 text-slate-400 transition ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-4 text-sm leading-8 text-slate-600 whitespace-pre-wrap">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
