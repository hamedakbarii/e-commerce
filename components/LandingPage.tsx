"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  ChevronLeft,
  Headphones,
  Laptop,
  PackageCheck,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Watch,
} from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Blogs from "@/components/Blogs";

interface Product {
  id: number;
  title: string;
  price: number;
  image?: string;
  shortDescription?: string;
  sellCount?: number;
  status?: boolean;
}

const categories = [
  { title: "موبایل", subtitle: "جدیدترین مدل‌ها", icon: Smartphone },
  { title: "لپ‌تاپ", subtitle: "برای کار و بازی", icon: Laptop },
  { title: "مد و پوشاک", subtitle: "استایل تازه", icon: Shirt },
  { title: "ساعت و اکسسوری", subtitle: "انتخاب‌های خاص", icon: Watch },
  { title: "زیبایی و سلامت", subtitle: "مراقبت روزانه", icon: Sparkles },
  { title: "خانه و زندگی", subtitle: "برای خانه بهتر", icon: ShoppingBag },
];

const fallbackProducts: Product[] = [
  { id: 1, title: "هدفون بی‌سیم حرفه‌ای", price: 2890000, sellCount: 124 },
  { id: 2, title: "ساعت هوشمند سری جدید", price: 4650000, sellCount: 98 },
  { id: 3, title: "کفش روزمره سبک", price: 1980000, sellCount: 76 },
  { id: 4, title: "اسپیکر قابل حمل", price: 3250000, sellCount: 61 },
];

function extractProducts(response: unknown): Product[] {
  if (Array.isArray(response)) return response;
  if (!response || typeof response !== "object") return [];

  const value = response as {
    list?: Product[];
    data?: Product[] | { list?: Product[] };
  };

  if (Array.isArray(value.data)) return value.data;
  if (value.data && Array.isArray(value.data.list)) return value.data.list;
  return Array.isArray(value.list) ? value.list : [];
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("fa-IR").format(price);
}

export default function LandingPage() {
  const { data, isLoading } = useProducts();
  const apiProducts = extractProducts(data).filter(
    (product) => product.status !== false,
  );
  const products = (apiProducts.length ? apiProducts : fallbackProducts).slice(
    0,
    4,
  );

  return (
    <main className="overflow-hidden bg-[#fafafa] text-slate-900" dir="rtl">
      <section className="mx-auto max-w-7xl px-4 pb-8 pt-5 sm:px-6 lg:px-8">
        <div className="relative isolate min-h-[500px] overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-12 shadow-2xl shadow-blue-950/15 sm:px-12 lg:flex lg:items-center lg:px-16">
          <div
            className="absolute inset-0 -z-20 bg-cover bg-center opacity-35"
            style={{ backgroundImage: "url('/images/banner/banner-2.jpg')" }}
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-l from-slate-950 via-slate-950/90 to-blue-950/25" />
          <div className="absolute -left-24 -top-24 -z-10 size-80 rounded-full bg-blue-500/25 blur-3xl" />

          <div className="max-w-2xl text-white">
            <Badge className="mb-6 border border-white/15 bg-white/10 px-3 py-1.5 text-white backdrop-blur">
              خرید هوشمند، انتخاب مطمئن
            </Badge>
            <h1 className="text-4xl font-black leading-[1.25] sm:text-5xl lg:text-6xl">
              هر چیزی که می‌خواهی،
              <span className="block text-blue-400">یک انتخاب بهتر نزدیک‌تر است.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              از تازه‌ترین کالاهای دیجیتال تا انتخاب‌های روزمره؛ با ضمانت اصالت،
              ارسال سریع و پشتیبانی واقعی خرید کن.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 bg-blue-500 px-6 text-white hover:bg-blue-600">
                <Link href="/products">
                  مشاهده محصولات
                  <ArrowLeft />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 border-white/25 bg-white/5 px-6 text-white hover:bg-white/15 hover:text-white"
              >
                <Link href="#categories">دسته‌بندی‌ها</Link>
              </Button>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-3 text-center text-white lg:absolute lg:bottom-10 lg:left-10 lg:mt-0 lg:w-[360px]">
            {[
              ["+۲۵۰۰", "کالای متنوع"],
              ["+۱۸ هزار", "خریدار راضی"],
              ["۷ روز", "ضمانت بازگشت"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-white/8 p-4 backdrop-blur-md">
                <strong className="block text-lg">{value}</strong>
                <span className="mt-1 block text-[11px] text-slate-300">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3 sm:p-6">
          {[
            { icon: PackageCheck, title: "ارسال سریع", text: "تحویل امن به سراسر ایران" },
            { icon: BadgeCheck, title: "ضمانت اصالت", text: "تضمین کیفیت همه کالاها" },
            { icon: Headphones, title: "پشتیبانی همراه", text: "پاسخ‌گویی پیش و پس از خرید" },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-4 rounded-2xl p-3 sm:justify-center">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <item.icon className="size-6" />
              </div>
              <div>
                <h2 className="font-bold">{item.title}</h2>
                <p className="mt-1 text-xs text-slate-500">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <span className="text-sm font-bold text-blue-600">از کجا شروع کنیم؟</span>
            <h2 className="mt-2 text-2xl font-black sm:text-3xl">خرید براساس دسته‌بندی</h2>
          </div>
          <Link href="/products" className="hidden items-center gap-1 text-sm font-bold text-blue-600 sm:flex">
            همه محصولات <ChevronLeft className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category, index) => (
            <Link
              href={`/products?category=${encodeURIComponent(category.title)}`}
              key={category.title}
              className="group rounded-3xl border border-slate-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-950/5"
            >
              <div className={`flex size-12 items-center justify-center rounded-2xl ${index % 2 ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"}`}>
                <category.icon className="size-6" />
              </div>
              <h3 className="mt-5 font-extrabold">{category.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{category.subtitle}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <span className="text-sm font-bold text-blue-600">محبوب بین خریداران</span>
              <h2 className="mt-2 text-2xl font-black sm:text-3xl">پیشنهادهای ویژه امروز</h2>
            </div>
            <Button asChild variant="outline" className="hidden sm:inline-flex">
              <Link href="/products">مشاهده همه</Link>
            </Button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {isLoading
              ? Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-[360px] animate-pulse rounded-3xl bg-slate-100" />
                ))
              : products.map((product, index) => (
                  <Link
                    href={`/products/${product.id}`}
                    key={product.id}
                    className="group overflow-hidden rounded-3xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/8"
                  >
                    <div
                      className="relative flex aspect-square items-center justify-center bg-linear-to-br from-slate-50 to-slate-100 bg-contain bg-center bg-no-repeat"
                      style={product.image ? { backgroundImage: `url(${product.image})` } : undefined}
                    >
                      {!product.image && (
                        <ShoppingBag className="size-16 text-slate-300 transition group-hover:scale-110" />
                      )}
                      <Badge className="absolute right-4 top-4 bg-red-500 text-white">٪{10 + index * 5} تخفیف</Badge>
                    </div>
                    <div className="p-5">
                      <h3 className="line-clamp-1 font-bold">{product.title}</h3>
                      <p className="mt-2 line-clamp-1 text-xs text-slate-500">
                        {product.shortDescription || "انتخابی باکیفیت برای خرید مطمئن"}
                      </p>
                      <div className="mt-5 flex items-end justify-between">
                        <span className="text-xs text-slate-400">{product.sellCount ?? 0} فروش</span>
                        <div className="text-left">
                          <strong className="text-lg text-slate-900">{formatPrice(product.price)}</strong>
                          <span className="mr-1 text-xs text-slate-500">تومان</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-blue-600 px-6 py-12 text-white sm:px-12 lg:flex lg:items-center lg:justify-between lg:px-16">
          <div className="absolute -left-16 -top-28 size-72 rounded-full border-[40px] border-white/10" />
          <div className="relative max-w-2xl">
            <span className="text-sm font-bold text-blue-100">فرصت محدود این هفته</span>
            <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">تا ۳۰٪ تخفیف برای انتخاب‌های محبوب</h2>
            <p className="mt-4 text-blue-100">محصولات منتخب را با قیمت بهتر ببین و قبل از پایان موجودی انتخابت را نهایی کن.</p>
          </div>
          <Button asChild size="lg" className="relative mt-8 h-12 bg-white px-6 text-blue-700 hover:bg-blue-50 lg:mt-0">
            <Link href="/products">خرید با تخفیف <ArrowLeft /></Link>
          </Button>
        </div>
      </section>

      <Blogs />
    </main>
  );
}
