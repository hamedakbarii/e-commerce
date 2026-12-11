"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BadgeCheck,
  ChevronLeft,
  Gift,
  Headphones,
  Heart,
  Home,
  Laptop,
  PackageCheck,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
  Watch,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import { useGeneralSettings } from "@/hooks/useGeneralSettings";
import { extractCategories } from "@/services/categoryService";
import { getFileUrl } from "@/services/fileStoreService";
import { Badge } from "@/components/ui/badge";
import Blogs from "@/components/Blogs";
import { Slider } from "@/components/Slider";

interface Product {
  id: number;
  title: string;
  price: number;
  image?: string;
  shortDescription?: string;
  sellCount?: number;
  status?: boolean;
}

const categoryIcons: Record<string, LucideIcon> = {
  smartphone: Smartphone,
  phone: Smartphone,
  mobile: Smartphone,
  laptop: Laptop,
  computer: Laptop,
  shirt: Shirt,
  clothing: Shirt,
  clothes: Shirt,
  fashion: Shirt,
  watch: Watch,
  clock: Watch,
  sparkles: Sparkles,
  beauty: Sparkles,
  cosmetics: Sparkles,
  home: Home,
  house: Home,
  shoppingbag: ShoppingBag,
  bag: ShoppingBag,
  accessory: ShoppingBag,
  gift: Gift,
  offer: Gift,
  zap: Zap,
  discount: Zap,
  heart: Heart,
  favorite: Heart,
  tag: Tag,
};

const categoryTones = [
  "from-rose-100 to-rose-50 text-rose-600",
  "from-sky-100 to-sky-50 text-sky-600",
  "from-violet-100 to-violet-50 text-violet-600",
  "from-amber-100 to-amber-50 text-amber-600",
  "from-pink-100 to-pink-50 text-pink-600",
  "from-emerald-100 to-emerald-50 text-emerald-600",
  "from-orange-100 to-orange-50 text-orange-600",
  "from-red-100 to-red-50 text-red-600",
  "from-yellow-100 to-yellow-50 text-yellow-600",
  "from-fuchsia-100 to-fuchsia-50 text-fuchsia-600",
];

function resolveCategoryIcon(icon?: string | null) {
  if (!icon) return Tag;

  const key = icon
    .toLowerCase()
    .replace(/^fa[-_]/, "")
    .replace(/[^a-z0-9]/g, "");

  return categoryIcons[key] ?? Tag;
}

const fallbackProducts: Product[] = [
  { id: 1, title: "هدفون بی‌سیم حرفه‌ای", price: 2890000, sellCount: 124 },
  { id: 2, title: "ساعت هوشمند سری جدید", price: 4650000, sellCount: 98 },
  { id: 3, title: "کفش روزمره سبک", price: 1980000, sellCount: 76 },
  { id: 4, title: "اسپیکر قابل حمل", price: 3250000, sellCount: 61 },
  { id: 5, title: "کیف روزمره مینیمال", price: 1490000, sellCount: 54 },
  { id: 6, title: "شارژر سریع دو پورت", price: 890000, sellCount: 49 },
];

const brands = ["سامسونگ", "اپل", "شیائومی", "لنوو", "ایسوس", "سونی", "هوآوی", "جی‌بی‌ال"];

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

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-7 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="h-8 w-1.5 rounded-full bg-rose-600" />
        <div>
          <p className="text-xs font-bold text-rose-600">{eyebrow}</p>
          <h2 className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">{title}</h2>
        </div>
      </div>
      <Link href="/products" className="flex items-center gap-1 text-xs font-bold text-slate-500 transition hover:text-rose-600">
        مشاهده همه <ChevronLeft className="size-4" />
      </Link>
    </div>
  );
}

function ProductCard({ product, index }: { product: Product; index: number }) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="group min-w-0 overflow-hidden rounded-2xl border border-rose-100 bg-white transition duration-300 hover:-translate-y-1 hover:border-rose-200 hover:shadow-xl hover:shadow-rose-950/5"
    >
      <div
        className="relative flex aspect-square items-center justify-center bg-linear-to-br from-[#fff8fa] to-[#f8f8f8] bg-contain bg-center bg-no-repeat"
        style={product.image ? { backgroundImage: `url("${product.image}")` } : undefined}
      >
        {!product.image && (
          <ShoppingBag className="size-14 text-rose-200 transition duration-300 group-hover:scale-110 group-hover:text-rose-300" />
        )}
        <Badge className="absolute right-3 top-3 rounded-lg bg-rose-600 px-2.5 text-[10px] text-white">
          ٪{10 + (index % 4) * 5}
        </Badge>
        <span className="absolute bottom-3 left-3 flex size-8 items-center justify-center rounded-full bg-white text-slate-400 opacity-0 shadow-md transition group-hover:opacity-100">
          <ChevronLeft className="size-4" />
        </span>
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 min-h-12 text-sm font-bold leading-6 text-slate-800">{product.title}</h3>
        <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3">
          <span className="text-[10px] text-slate-400">{product.sellCount ?? 0} فروش</span>
          <div className="text-left">
            <strong className="text-base text-slate-900">{formatPrice(product.price)}</strong>
            <span className="mr-1 text-[10px] text-slate-500">تومان</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function LandingPage() {
  const { data, isLoading } = useProducts();
  const { data: categoriesData, isLoading: categoriesLoading } = useCategories();
  const { data: generalSettings } = useGeneralSettings();

  const showCategories = generalSettings?.homePageShowCategories ?? true;
  const showLatestProducts = generalSettings?.homePageShowLatestProducts ?? true;
  const showRecommendedProducts =
    generalSettings?.homePageShowRecommendedProducts ?? true;
  const showBrands = generalSettings?.homePageShowBrands ?? true;
  const showArticles = generalSettings?.homePageShowArticles ?? true;

  const apiProducts = extractProducts(data).filter((product) => product.status !== false);
  const products = (apiProducts.length ? apiProducts : fallbackProducts).slice(0, 6);

  const categories = useMemo(
    () =>
      extractCategories(categoriesData).filter(
        (category) => category.status !== false,
      ),
    [categoriesData],
  );

  return (
    <main className="overflow-hidden bg-[#fffafb] text-slate-900" dir="rtl">
      <Slider />

      {showCategories && (categoriesLoading || categories.length > 0) ? (
        <section id="categories" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center gap-4">
            <span className="h-px flex-1 bg-rose-100" />
            <h2 className="rounded-2xl border border-rose-100 bg-white px-6 py-2 text-xl font-black text-rose-600 shadow-sm">
              دسته‌بندی‌های محبوب
            </h2>
            <span className="h-px flex-1 bg-rose-100" />
          </div>
          <div className="grid grid-cols-5 gap-3 overflow-x-auto pb-3 sm:grid-cols-5 lg:grid-cols-10">
            {categoriesLoading
              ? Array.from({ length: 10 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex min-w-24 flex-col items-center gap-3"
                  >
                    <div className="aspect-square w-full animate-pulse rounded-2xl bg-rose-50" />
                    <div className="h-3 w-12 animate-pulse rounded bg-rose-50" />
                  </div>
                ))
              : categories.map((category, index) => {
                  const Icon = resolveCategoryIcon(category.icon);
                  const tone = categoryTones[index % categoryTones.length];

                  return (
                    <Link
                      href={`/products?category=${encodeURIComponent(category.title)}`}
                      key={category.id}
                      className="group flex min-w-24 flex-col items-center gap-3 text-center"
                    >
                      <div
                        className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-rose-100 bg-linear-to-br ${tone} transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-rose-950/5`}
                      >
                        {category.image ? (
                          <Image
                            src={getFileUrl(category.image)}
                            alt={category.title}
                            fill
                            sizes="(max-width: 640px) 20vw, 10vw"
                            className="object-cover"
                          />
                        ) : (
                          <Icon className="size-8 transition duration-300 group-hover:scale-110" />
                        )}
                      </div>
                      <span className="whitespace-nowrap text-xs font-bold text-slate-700">
                        {category.title}
                      </span>
                    </Link>
                  );
                })}
          </div>
        </section>
      ) : null}

      <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-14 sm:grid-cols-2 sm:px-6 lg:px-8">
        <Link href="/products?sort=popular" className="group relative overflow-hidden rounded-3xl bg-linear-to-l from-[#301018] to-[#8f1231] p-7 text-white shadow-lg shadow-rose-950/10">
          <div className="absolute -left-10 -top-16 size-48 rounded-full border-[32px] border-white/10" />
          <div className="relative flex min-h-32 items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-rose-200">انتخاب‌های پرفروش</span>
              <h2 className="mt-2 text-2xl font-black">محبوب‌ترین‌های آشاپ</h2>
              <p className="mt-3 text-sm text-rose-100">محصولات منتخب کاربران با خرید مطمئن</p>
            </div>
            <Gift className="size-20 shrink-0 text-white/20 transition group-hover:rotate-6 group-hover:scale-110" />
          </div>
        </Link>
        <Link href="/products" className="group relative overflow-hidden rounded-3xl bg-linear-to-l from-[#ffccda] to-[#fff0f4] p-7 text-rose-950 shadow-lg shadow-rose-950/5">
          <div className="absolute -left-8 -bottom-20 size-48 rounded-full bg-white/35" />
          <div className="relative flex min-h-32 items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-rose-600">تازه رسیده‌ها</span>
              <h2 className="mt-2 text-2xl font-black">جدیدترین محصولات</h2>
              <p className="mt-3 text-sm text-rose-800/70">تازه‌ترین انتخاب‌ها را قبل از همه ببینید</p>
            </div>
            <Sparkles className="size-20 shrink-0 text-rose-500/25 transition group-hover:rotate-6 group-hover:scale-110" />
          </div>
        </Link>
      </section>

      {showRecommendedProducts && (
        <section className="bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionTitle eyebrow="خرید هوشمندانه" title="پیشنهادهای اقتصادی آشاپ" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {isLoading
                ? Array.from({ length: 6 }).map((_, index) => (
                    <div key={index} className="aspect-[3/4] animate-pulse rounded-2xl bg-slate-100" />
                  ))
                : products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
            </div>
          </div>
        </section>
      )}

      {showLatestProducts && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionTitle eyebrow="تازه‌های فروشگاه" title="جدیدترین محصولات" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {products.map((product, index) => (
              <ProductCard key={`new-${product.id}`} product={product} index={index + 1} />
            ))}
          </div>
        </section>
      )}

      {showBrands && (
        <section className="border-y border-rose-100 bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-7 text-center">
              <p className="text-xs font-bold text-rose-600">انتخاب از میان بهترین‌ها</p>
              <h2 className="mt-2 text-2xl font-black">محبوب‌ترین برندها</h2>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {brands.map((brand) => (
                <Link
                  href={`/products?brand=${encodeURIComponent(brand)}`}
                  key={brand}
                  className="rounded-2xl border border-slate-100 bg-[#fffafb] px-3 py-5 text-center text-sm font-black text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                >
                  {brand}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {showArticles && <Blogs />}

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-px overflow-hidden rounded-3xl border border-rose-100 bg-rose-100 sm:grid-cols-3">
          {[
            { icon: PackageCheck, title: "ارسال سریع", text: "تحویل امن به سراسر ایران" },
            { icon: BadgeCheck, title: "ضمانت اصالت", text: "تضمین کیفیت همه کالاها" },
            { icon: Headphones, title: "پشتیبانی همراه", text: "پاسخ‌گویی پیش و پس از خرید" },
          ].map((item) => (
            <div key={item.title} className="flex items-center justify-center gap-4 bg-white p-6">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <item.icon className="size-5" />
              </div>
              <div>
                <h2 className="text-sm font-black">{item.title}</h2>
                <p className="mt-1 text-xs text-slate-500">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
