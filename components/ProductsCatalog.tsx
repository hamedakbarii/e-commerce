"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Filter,
  Grid2X2,
  List,
  PackageSearch,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Truck,
  X,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { getFileUrl } from "@/services/fileStoreService";
import { useProducts } from "@/hooks/useProducts";
import { useCartStore } from "@/store/cartStore";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ProductCategory {
  id?: number;
  title?: string;
  name?: string;
}

interface Product {
  id: number;
  title: string;
  code?: string;
  price: number;
  image?: string | { url?: string | null; fileId?: number | null } | null;
  shortDescription?: string;
  sellCount?: number;
  viewCount?: number;
  status?: boolean;
  categoryTitle?: string;
  category?: string | ProductCategory;
  categories?: Array<string | ProductCategory>;
}

type SortValue = "newest" | "popular" | "price-low" | "price-high";

const ITEMS_PER_PAGE = 8;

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

function getCategoryNames(product: Product) {
  const names: string[] = [];
  if (product.categoryTitle) names.push(product.categoryTitle);

  if (typeof product.category === "string") names.push(product.category);
  if (product.category && typeof product.category === "object") {
    const title = product.category.title ?? product.category.name;
    if (title) names.push(title);
  }

  for (const category of product.categories ?? []) {
    if (typeof category === "string") names.push(category);
    else {
      const title = category.title ?? category.name;
      if (title) names.push(title);
    }
  }

  return [...new Set(names)];
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("fa-IR").format(price);
}

interface ProductsCatalogProps {
  initialCategory?: string;
  initialQuery?: string;
}

export default function ProductsCatalog({
  initialCategory = "",
  initialQuery = "",
}: ProductsCatalogProps) {
  const { data, isLoading, error, refetch } = useProducts();
  const addItem = useCartStore((state) => state.addItem);
  const [search, setSearch] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sort, setSort] = useState<SortValue>("newest");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const products = useMemo(() => extractProducts(data), [data]);
  const categories = useMemo(
    () =>
      [...new Set(products.flatMap(getCategoryNames))].sort((a, b) =>
        a.localeCompare(b, "fa"),
      ),
    [products],
  );
  const maxPrice = useMemo(
    () => Math.max(...products.map((product) => product.price || 0), 0),
    [products],
  );
  const [priceLimit, setPriceLimit] = useState(0);
  const effectivePriceLimit = priceLimit || maxPrice;

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fa");
    const selected = selectedCategory.toLocaleLowerCase("fa");

    return products
      .filter((product) => {
        const matchesSearch =
          !query ||
          product.title.toLocaleLowerCase("fa").includes(query) ||
          product.code?.toLocaleLowerCase("fa").includes(query) ||
          product.shortDescription?.toLocaleLowerCase("fa").includes(query);
        const names = getCategoryNames(product);
        const matchesCategory =
          !selectedCategory ||
          !categories.length ||
          names.some((name) => name.toLocaleLowerCase("fa") === selected);
        const matchesAvailability = !onlyAvailable || product.status !== false;
        const matchesPrice = !effectivePriceLimit || product.price <= effectivePriceLimit;

        return matchesSearch && matchesCategory && matchesAvailability && matchesPrice;
      })
      .sort((first, second) => {
        if (sort === "price-low") return first.price - second.price;
        if (sort === "price-high") return second.price - first.price;
        if (sort === "popular") return (second.sellCount ?? 0) - (first.sellCount ?? 0);
        return second.id - first.id;
      });
  }, [
    categories.length,
    effectivePriceLimit,
    onlyAvailable,
    products,
    search,
    selectedCategory,
    sort,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE),
  );
  const activePage = Math.min(currentPage, totalPages);
  const visibleProducts = filteredProducts.slice(
    (activePage - 1) * ITEMS_PER_PAGE,
    activePage * ITEMS_PER_PAGE,
  );

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("");
    setOnlyAvailable(false);
    setPriceLimit(0);
    setSort("newest");
    setCurrentPage(1);
  };

  const addToCart = (product: Product) => {
    addItem({
      id: String(product.id),
      name: product.title,
      price: product.price,
      quantity: 1,
      image: getFileUrl(product.image),
    });
    toast.success(`«${product.title}» به سبد خرید اضافه شد`);
  };

  return (
    <main className="min-h-screen bg-[#fffafb] text-slate-900" dir="rtl">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Link href="/" className="hover:text-rose-600">خانه</Link>
                <ChevronLeft className="size-3" />
                <span>محصولات</span>
              </div>
              <h1 className="mt-5 text-3xl font-black sm:text-4xl">همه محصولات آشاپ</h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
                بین انتخاب‌های متنوع جست‌وجو کنید و محصول مناسب را با ضمانت اصالت و ارسال مطمئن بخرید.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:w-fit">
              {[
                [Truck, "ارسال سریع"],
                [ShieldCheck, "ضمانت اصالت"],
                [RotateCcw, "۷ روز بازگشت"],
              ].map(([Icon, label]) => {
                const FeatureIcon = Icon as typeof Truck;
                return (
                  <div key={label as string} className="flex flex-col items-center gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-center text-[11px] text-slate-500">
                    <FeatureIcon className="size-5 text-rose-600" />
                    {label as string}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute right-4 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="جست‌وجوی نام، توضیحات یا کد محصول..."
              className="h-12 rounded-2xl bg-white pr-12 shadow-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCurrentPage(1);
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                aria-label="پاک کردن جست‌وجو"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-2xl bg-white lg:hidden"
            onClick={() => setFiltersOpen((current) => !current)}
          >
            <Filter /> فیلترها
          </Button>
          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as SortValue);
              setCurrentPage(1);
            }}
            className="h-12 rounded-2xl border border-input bg-white px-4 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50"
            aria-label="مرتب‌سازی محصولات"
          >
            <option value="newest">جدیدترین</option>
            <option value="popular">پرفروش‌ترین</option>
            <option value="price-low">ارزان‌ترین</option>
            <option value="price-high">گران‌ترین</option>
          </select>
          <div className="hidden rounded-2xl border border-slate-200 bg-white p-1 sm:flex">
            <button
              type="button"
              onClick={() => setView("grid")}
              className={`flex size-9 items-center justify-center rounded-xl ${view === "grid" ? "bg-slate-900 text-white" : "text-slate-400"}`}
              aria-label="نمایش شبکه‌ای"
            >
              <Grid2X2 className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              className={`flex size-9 items-center justify-center rounded-xl ${view === "list" ? "bg-slate-900 text-white" : "text-slate-400"}`}
              aria-label="نمایش فهرستی"
            >
              <List className="size-4" />
            </button>
          </div>
        </div>

        <div className="grid gap-7 lg:grid-cols-[250px_1fr]">
          <aside className={`${filtersOpen ? "block" : "hidden"} h-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:block`}>
            <div className="flex items-center justify-between gap-4">
              <h2 className="flex items-center gap-2 font-extrabold">
                <SlidersHorizontal className="size-4 text-rose-600" /> فیلترها
              </h2>
              <button type="button" onClick={resetFilters} className="text-xs font-bold text-rose-600">پاک کردن</button>
            </div>

            {categories.length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="text-sm font-bold">دسته‌بندی</h3>
                <div className="mt-4 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory("");
                      setCurrentPage(1);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm ${!selectedCategory ? "bg-rose-50 font-bold text-rose-700" : "text-slate-600 hover:bg-slate-50"}`}
                  >
                    همه محصولات {!selectedCategory && <Check className="size-4" />}
                  </button>
                  {categories.map((category) => (
                    <button
                      type="button"
                      key={category}
                      onClick={() => {
                        setSelectedCategory(category);
                        setCurrentPage(1);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm ${selectedCategory === category ? "bg-rose-50 font-bold text-rose-700" : "text-slate-600 hover:bg-slate-50"}`}
                    >
                      {category} {selectedCategory === category && <Check className="size-4" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {maxPrice > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold">حداکثر قیمت</h3>
                  <span className="text-xs text-slate-500">{formatPrice(effectivePriceLimit)} تومان</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={maxPrice}
                  step={Math.max(Math.round(maxPrice / 100), 1)}
                  value={effectivePriceLimit}
                  onChange={(event) => {
                    setPriceLimit(Number(event.target.value));
                    setCurrentPage(1);
                  }}
                  className="mt-5 w-full accent-rose-600"
                  aria-label="حداکثر قیمت"
                />
              </div>
            )}

            <label className="mt-6 flex cursor-pointer items-center justify-between gap-4 border-t border-slate-100 pt-5 text-sm font-bold">
              فقط کالاهای موجود
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(event) => {
                  setOnlyAvailable(event.target.checked);
                  setCurrentPage(1);
                }}
                className="size-4 accent-rose-600"
              />
            </label>
          </aside>

          <div>
            <div className="mb-5 flex items-center justify-between gap-4">
              <p className="text-sm text-slate-500">
                {isLoading ? "در حال دریافت..." : `${new Intl.NumberFormat("fa-IR").format(filteredProducts.length)} محصول`}
              </p>
              {(search || selectedCategory || onlyAvailable || priceLimit) && (
                <div className="flex flex-wrap justify-end gap-2">
                  {selectedCategory && <Badge variant="secondary">{selectedCategory}</Badge>}
                  {onlyAvailable && <Badge variant="secondary">فقط موجود</Badge>}
                </div>
              )}
            </div>

            {isLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="h-[390px] animate-pulse rounded-3xl bg-slate-100" />
                ))}
              </div>
            ) : error ? (
              <div className="flex min-h-96 flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 text-center">
                <PackageSearch className="size-16 text-red-200" />
                <h2 className="mt-5 text-xl font-black">دریافت محصولات ممکن نشد</h2>
                <p className="mt-2 text-sm text-slate-500">{(error as Error).message}</p>
                <Button variant="outline" className="mt-6" onClick={() => refetch()}>تلاش دوباره</Button>
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="flex min-h-96 flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 text-center">
                <PackageSearch className="size-16 text-slate-200" />
                <h2 className="mt-5 text-xl font-black">محصولی پیدا نشد</h2>
                <p className="mt-2 text-sm text-slate-500">فیلترها یا عبارت جست‌وجو را تغییر دهید.</p>
                <Button variant="outline" className="mt-6" onClick={resetFilters}>حذف فیلترها</Button>
              </div>
            ) : (
              <div className={view === "grid" ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-3" : "space-y-4"}>
                {visibleProducts.map((product) => {
                  const imageUrl = getFileUrl(product.image);

                  return (
                  <article
                    key={product.id}
                    className={`group overflow-hidden border border-rose-100/70 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-rose-300 hover:shadow-[0_18px_40px_-18px_rgba(237,23,68,0.45)] ${view === "list" ? "sm:flex sm:min-h-56" : ""}`}
                  >
                    <Link
                      href={`/products/${product.id}`}
                      className={`relative flex items-center justify-center bg-[#fff7f9] ${view === "list" ? "aspect-square sm:w-60 sm:shrink-0" : "aspect-square"}`}
                      aria-label={`مشاهده ${product.title}`}
                    >
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={product.title}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 100vw, 20vw"
                          className="object-contain p-6 transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <ShoppingBag className="size-16 text-slate-300 transition group-hover:scale-110" />
                      )}
                      <Badge className={`absolute right-4 top-4 ${product.status === false ? "bg-slate-200 text-slate-600" : "bg-emerald-100 text-emerald-700"}`}>
                        {product.status === false ? "ناموجود" : "موجود"}
                      </Badge>
                    <span className="absolute inset-x-0 bottom-0 translate-y-full bg-rose-600/95 py-2 text-center text-xs font-bold text-white transition-transform duration-300 group-hover:translate-y-0">مشاهده محصول</span>
                    </Link>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="text-xs text-slate-400">{getCategoryNames(product)[0] ?? product.code ?? "محصول آشاپ"}</div>
                      <Link href={`/products/${product.id}`}>
                        <h2 className="mt-2 line-clamp-2 min-h-12 text-sm font-medium leading-6 text-slate-800 transition group-hover:text-rose-600">{product.title}</h2>
                      </Link>
                      <p className={`mt-2 text-xs leading-5 text-rose-500 ${view === "grid" ? "line-clamp-1" : "line-clamp-2"}`}>
                        {product.shortDescription || "محصولی باکیفیت برای یک خرید مطمئن"}
                      </p>
                      <div className="mt-auto flex items-end justify-between gap-4 pt-5">
                        <div>
                          <strong className="text-base font-black text-slate-900">{formatPrice(product.price)}</strong>
                          <span className="mr-1 text-xs text-slate-500">تومان</span>
                        </div>
                        <Button
                          type="button"
                          size="icon-lg"
                          className="rounded-xl bg-rose-600 text-white hover:bg-rose-700"
                          disabled={product.status === false}
                          onClick={() => addToCart(product)}
                          aria-label={`افزودن ${product.title} به سبد خرید`}
                        >
                          <ShoppingBag />
                        </Button>
                      </div>
                    </div>
                  </article>
                  );
                })}
              </div>
            )}

            {!isLoading && !error && totalPages > 1 && (
              <nav className="mt-10 flex items-center justify-center gap-2" aria-label="صفحه‌بندی محصولات">
                <Button
                  variant="outline"
                  size="icon"
                  disabled={activePage === 1}
                  onClick={() => setCurrentPage(Math.max(1, activePage - 1))}
                  aria-label="صفحه قبل"
                >
                  <ChevronRight />
                </Button>
                {Array.from({ length: totalPages }).map((_, index) => {
                  const page = index + 1;
                  return (
                    <Button
                      key={page}
                      variant={page === activePage ? "default" : "outline"}
                      size="icon"
                      className={page === activePage ? "bg-rose-600 text-white" : ""}
                      onClick={() => setCurrentPage(page)}
                    >
                      {new Intl.NumberFormat("fa-IR").format(page)}
                    </Button>
                  );
                })}
                <Button
                  variant="outline"
                  size="icon"
                  disabled={activePage === totalPages}
                  onClick={() =>
                    setCurrentPage(Math.min(totalPages, activePage + 1))
                  }
                  aria-label="صفحه بعد"
                >
                  <ChevronLeft />
                </Button>
              </nav>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-slate-950 px-6 py-10 text-white sm:px-10 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-2xl font-black">برای انتخاب محصول نیاز به راهنمایی داری؟</h2>
            <p className="mt-3 text-sm text-slate-400">تیم پشتیبانی آشاپ قبل از خرید هم کنار شماست.</p>
          </div>
          <Button asChild size="lg" className="h-12 bg-rose-600 px-6 text-white hover:bg-rose-700">
            <Link href="/contact-us">ارتباط با ما <ArrowLeft /></Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
