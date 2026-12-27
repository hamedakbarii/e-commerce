"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BadgeCheck,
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
  Star,
  Tag,
  Watch,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import { useBrands } from "@/hooks/useBrands";
import { useGeneralSettings } from "@/hooks/useGeneralSettings";
import { extractBrands } from "@/services/brandService";
import { extractCategories } from "@/services/categoryService";
import { getFileUrl } from "@/services/fileStoreService";
import { Badge } from "@/components/ui/badge";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Blogs from "@/components/Blogs";
import ShowAllLink from "@/components/ShowAllLink";
import { Slider } from "@/components/Slider";

interface Product {
  id: number;
  title: string;
  price: number;
  image?: string | { url?: string | null; fileId?: number | null } | null;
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

function SectionTitle({
  eyebrow,
  title,
  center = false,
  showAll = true,
}: {
  eyebrow: string;
  title: string;
  center?: boolean;
  showAll?: boolean;
}) {
  if (center) {
    return (
      <div className="mb-8 flex items-center gap-10">
        <span className="h-px flex-1 bg-rose-100" />
        <h2 className="shrink-0 rounded-2xl border border-rose-100 bg-rose-50/80 px-6 py-2 text-xl font-black text-rose-700 shadow-xs md:text-3xl">
          <span className="bg-linear-to-r from-rose-600 via-rose-500 to-rose-700 bg-clip-text text-transparent">
            {title}
          </span>
        </h2>
        <span className="h-px flex-1 bg-rose-100" />
      </div>
    );
  }

  return (
    <div className="mb-7 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="h-8 w-1.5 rounded-full bg-rose-600" />
        <div>
          <p className="text-xs font-bold text-rose-600">{eyebrow}</p>
          <h2 className="shrink-0 rounded-2xl border border-rose-100 bg-rose-50/80 px-6 py-2 text-2xl font-black text-rose-700 shadow-xs md:text-3xl">
            <span className="bg-linear-to-r from-rose-600 via-rose-500 to-rose-700 bg-clip-text text-transparent">
              {title}
            </span>
          </h2>
        </div>
      </div>
      {showAll ? <ShowAllLink href="/products" /> : null}
    </div>
  );
}

function ProductCard({ product, index }: { product: Product; index: number }) {
  const imageUrl = getFileUrl(product.image);

  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex min-w-0 gap-3 overflow-hidden border border-rose-100/70 bg-white p-3 transition-all duration-300 hover:-translate-y-1 hover:border-rose-300 hover:shadow-[0_18px_40px_-18px_rgba(237,23,68,0.45)] md:block md:p-0"
    >
      <div className="relative size-36 shrink-0 overflow-hidden bg-[#fff7f9] md:aspect-square md:size-auto">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={product.title}
            fill
            unoptimized
            sizes="(max-width: 768px) 144px, 20vw"
            className="object-contain p-6 transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <span className="flex size-full items-center justify-center">
            <ShoppingBag className="size-10 text-rose-200" />
          </span>
        )}
        <Badge className="absolute right-2 top-2 rounded-md bg-rose-600 px-2 text-[10px] text-white md:right-3 md:top-3">
          ٪{10 + (index % 4) * 5}
        </Badge>
        <span className="absolute inset-x-0 bottom-0 translate-y-full bg-rose-600/95 py-2 text-center text-xs font-bold text-white transition-transform duration-300 group-hover:translate-y-0">
          مشاهده محصول
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col md:p-4 md:pt-0">
        <h3 className="line-clamp-2 text-xs font-medium leading-5 text-slate-800 md:min-h-12 md:text-sm">
          {product.title}
        </h3>
        <p className="mt-1 line-clamp-1 text-[11px] text-rose-500 md:mt-2">
          {product.shortDescription || "محصولی باکیفیت از آشاپ"}
        </p>
        <div className="mt-auto flex items-end justify-between pt-3 md:border-t md:border-slate-100">
          <span className="text-[10px] text-slate-400">
            {product.sellCount ?? 0} فروش
          </span>
          <div className="text-left">
            <strong className="text-base font-black text-slate-900">
              {formatPrice(product.price)}
            </strong>
            <span className="mr-1 text-[10px] text-slate-500">تومان</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

type Brand = ReturnType<typeof extractBrands>[number];

function BrandsSlider({ brands }: { brands: Brand[] }) {
  return (
    <Carousel
      opts={{ align: "start", loop: true, direction: "rtl" }}
      className="relative"
      aria-label="اسلایدر برندها"
    >
      <CarouselContent className="-ml-3">
        {brands.map((brand) => {
          const imageUrl = getFileUrl(brand.image);
          const target = brand.urlName || brand.title;

          return (
            <CarouselItem
              key={brand.id}
              className="basis-1/2 pl-3 sm:basis-1/3 md:basis-1/4 lg:basis-1/6 xl:basis-1/8"
            >
              <Link
                href={`/products?brand=${encodeURIComponent(target)}`}
                className="group flex h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-white bg-white px-3 py-3 text-center text-slate-600 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-rose-200 hover:shadow-lg"
              >
                {imageUrl ? (
                  <div className="relative h-10 w-full">
                    <Image
                      src={imageUrl}
                      alt={brand.title}
                      fill
                      unoptimized
                      sizes="120px"
                      className="object-contain transition duration-300 group-hover:scale-105"
                    />
                  </div>
                ) : null}
                <span
                  className={`line-clamp-1 w-full text-center font-bold text-rose-600 ${
                    imageUrl ? "text-xs" : "text-sm"
                  }`}
                >
                  {brand.title}
                </span>
              </Link>
            </CarouselItem>
          );
        })}
      </CarouselContent>

      <CarouselPrevious className="left-auto right-0 hidden size-9 border-rose-100 bg-white text-rose-600 shadow-lg hover:bg-rose-600 hover:text-white sm:flex sm:-right-4 [&>svg]:rotate-180" />
      <CarouselNext className="right-auto left-0 hidden size-9 border-rose-100 bg-white text-rose-600 shadow-lg hover:bg-rose-600 hover:text-white sm:flex sm:-left-4 [&>svg]:rotate-180" />
    </Carousel>
  );
}

export default function LandingPage() {
  const { data, isLoading } = useProducts();
  const { data: categoriesData, isLoading: categoriesLoading } =
    useCategories();
  const { data: brandsData, isLoading: brandsLoading } = useBrands();
  const { data: generalSettings } = useGeneralSettings();

  const showCategories = generalSettings?.homePageShowCategories ?? true;
  const showLatestProducts =
    generalSettings?.homePageShowLatestProducts ?? true;
  const showRecommendedProducts =
    generalSettings?.homePageShowRecommendedProducts ?? true;
  const showBrands = generalSettings?.homePageShowBrands ?? true;
  const showArticles = generalSettings?.homePageShowArticles ?? true;

  const apiProducts = extractProducts(data).filter(
    (product) => product.status !== false,
  );
  const products = (apiProducts.length ? apiProducts : fallbackProducts).slice(
    0,
    6,
  );

  const categories = useMemo(
    () =>
      extractCategories(categoriesData)
        .filter((category) => category.status !== false)
        .slice(0, 10),
    [categoriesData],
  );

  const brands = useMemo(
    () => extractBrands(brandsData).filter((brand) => brand.status !== false),
    [brandsData],
  );

  return (
    <main className="overflow-hidden bg-[#fffafb] text-slate-900" dir="rtl">
      <Slider />

      {showCategories && (categoriesLoading || categories.length > 0) ? (
        <section
          id="categories"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
        >
          <div className="mb-8 flex items-center gap-4">
            <span className="h-px flex-1 bg-rose-100" />
            <h2 className="shrink-0 rounded-2xl border border-rose-100 bg-rose-50/80 px-6 py-2 text-xl font-black text-rose-700 shadow-xs md:text-3xl">
              <span className="bg-linear-to-r from-rose-600 via-rose-500 to-rose-700 bg-clip-text text-transparent">
                دسته‌بندی‌های محبوب
              </span>
            </h2>
            <span className="h-px flex-1 bg-rose-100" />
          </div>
          <div className="flex justify-between overflow-x-auto pb-3">
            {categoriesLoading
              ? Array.from({ length: 10 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex w-24 shrink-0 flex-col items-center gap-3"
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
                      className="group flex w-24 shrink-0 flex-col items-center gap-3 text-center"
                    >
                      <div
                        className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-rose-100 bg-linear-to-br ${tone} transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-rose-950/5`}
                      >
                        {category.image ? (
                          <Image
                            src={getFileUrl(category.image)}
                            alt={category.title}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 96px, 10vw"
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

      {showRecommendedProducts && (
        <section className="bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionTitle
              eyebrow="خرید هوشمندانه"
              title="پیشنهادهای اقتصادی آشاپ"
              center
              showAll={false}
            />
            <Carousel
              opts={{ align: "start", direction: "rtl", loop: true }}
              className="w-full"
            >
              <CarouselContent className="-ml-3">
                {isLoading
                  ? Array.from({ length: 6 }).map((_, index) => (
                      <CarouselItem
                        key={index}
                        className="basis-1/2 pl-3 md:basis-1/3 lg:basis-1/4"
                      >
                        <div className="aspect-[3/4] animate-pulse rounded-2xl bg-slate-100" />
                      </CarouselItem>
                    ))
                  : products.map((product, index) => (
                      <CarouselItem
                        key={product.id}
                        className="basis-1/2 pl-3 md:basis-1/3 lg:basis-1/4"
                      >
                        <ProductCard product={product} index={index} />
                      </CarouselItem>
                    ))}
              </CarouselContent>
              <CarouselPrevious className="left-auto right-0 hidden size-9 border-rose-100 bg-white text-rose-600 shadow-lg hover:bg-rose-600 hover:text-white sm:flex sm:-right-4 [&>svg]:rotate-180" />
              <CarouselNext className="right-auto left-0 hidden size-9 border-rose-100 bg-white text-rose-600 shadow-lg hover:bg-rose-600 hover:text-white sm:flex sm:-left-4 [&>svg]:rotate-180" />
            </Carousel>
          </div>
        </section>
      )}

      {showLatestProducts && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionTitle eyebrow="تازه‌های فروشگاه" title="جدیدترین محصولات" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {products.map((product, index) => (
              <ProductCard
                key={`new-${product.id}`}
                product={product}
                index={index + 1}
              />
            ))}
          </div>
        </section>
      )}

      {showBrands && (brandsLoading || brands.length > 0) && (
        <section className="bg-[#fffafb] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-linear-to-br from-rose-100 via-rose-50 to-rose-100 p-5 shadow-sm sm:p-8">
              <div className="mb-7 flex items-center justify-center gap-3">
                <span className="flex size-7 items-center justify-center rounded-lg bg-rose-600 text-white">
                  <Star className="size-4 fill-current" />
                </span>
                <h2 className="text-xl font-black text-rose-700 md:text-2xl">
                  محبوب‌ترین برندها
                </h2>
                <span className="flex size-7 items-center justify-center rounded-lg bg-rose-600 text-white">
                  <Star className="size-4 fill-current" />
                </span>
              </div>
              <div className="mt-7">
                {brandsLoading ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
                    {Array.from({ length: 8 }).map((_, index) => (
                      <div
                        key={index}
                        className="h-24 animate-pulse rounded-2xl bg-rose-50"
                      />
                    ))}
                  </div>
                ) : (
                  <BrandsSlider brands={brands} />
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {showArticles && <Blogs />}

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-px overflow-hidden rounded-3xl border border-rose-100 bg-rose-100 sm:grid-cols-3">
          {[
            {
              icon: PackageCheck,
              title: "ارسال سریع",
              text: "تحویل امن به سراسر ایران",
            },
            {
              icon: BadgeCheck,
              title: "ضمانت اصالت",
              text: "تضمین کیفیت همه کالاها",
            },
            {
              icon: Headphones,
              title: "پشتیبانی همراه",
              text: "پاسخ‌گویی پیش و پس از خرید",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-center justify-center gap-4 bg-white p-6"
            >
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
