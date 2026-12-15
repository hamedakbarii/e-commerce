"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronLeft,
  Heart,
  Minus,
  PackageCheck,
  PackageSearch,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useProduct, useProducts } from "@/hooks/useProducts";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { profileService } from "@/services/profileService";
import { getGuestSessionId } from "@/lib/guestSession";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getFileUrl } from "@/services/fileStoreService";

type ProductImage =
  | string
  | { url?: string | null; fileId?: number | null }
  | null;

interface GalleryItem {
  id?: number;
  imageName?: ProductImage;
  image?: ProductImage;
  imageUrl?: ProductImage;
  displayPriority?: number;
}

interface FeatureItem {
  id?: number;
  title?: string;
  featureTitle?: string;
  name?: string;
  featureValue?: string;
  value?: string;
}

interface ColorItem {
  id?: number;
  colorName?: string;
  name?: string;
  colorCode?: string;
  code?: string;
}

interface CategoryItem {
  id?: number;
  title?: string;
  name?: string;
}

interface Product {
  id: number;
  title: string;
  code?: string;
  price: number;
  image?: ProductImage;
  shortDescription?: string;
  description?: string;
  viewCount?: number;
  sellCount?: number;
  status?: boolean;
  productGalleries?: GalleryItem[];
  galleries?: GalleryItem[];
  productFeatures?: FeatureItem[];
  features?: FeatureItem[];
  colors?: ColorItem[];
  productColors?: ColorItem[];
  categories?: CategoryItem[];
  category?: string | CategoryItem;
  brand?: string | { title?: string; name?: string };
}

function extractProduct(response: unknown): Product | null {
  if (!response || typeof response !== "object") return null;
  const value = response as {
    data?: Product | { item?: Product; result?: Product };
    item?: Product;
    result?: Product;
    id?: number;
  };

  if (value.data && "id" in value.data) return value.data as Product;
  if (value.data && "item" in value.data && value.data.item) return value.data.item;
  if (value.data && "result" in value.data && value.data.result) return value.data.result;
  if (value.item) return value.item;
  if (value.result) return value.result;
  return typeof value.id === "number" ? (value as Product) : null;
}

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

function getImage(item: GalleryItem) {
  return getFileUrl(item.imageName ?? item.imageUrl ?? item.image);
}

function getBrand(product: Product) {
  if (typeof product.brand === "string") return product.brand;
  return product.brand?.title ?? product.brand?.name ?? "";
}

export default function ProductDetails({ productId }: { productId: number }) {
  const { data, isLoading, error, refetch } = useProduct(productId);
  const { data: productsData } = useProducts();
  const addItem = useCartStore((state) => state.addItem);
  const product = extractProduct(data);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"description" | "features" | "shipping">("description");

  const queryClient = useQueryClient();
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const guestSessionId = useMemo(
    () => (isLoggedIn ? "" : getGuestSessionId()),
    [isLoggedIn],
  );
  const { data: favorites = [] } = useQuery({
    queryKey: ["favorites", isLoggedIn ? "user" : guestSessionId],
    queryFn: () =>
      profileService.getFavorites(isLoggedIn ? undefined : guestSessionId),
    enabled: isLoggedIn || Boolean(guestSessionId),
    retry: false,
  });
  const isFavorite = favorites.some((item) => item.id === productId);

  const favoriteMutation = useMutation({
    mutationFn: (next: boolean) => {
      const sessionId = isLoggedIn ? undefined : guestSessionId;

      return next
        ? profileService.addFavorite(productId, sessionId)
        : profileService.removeFavorite(productId, sessionId);
    },
    onSuccess: (_, next) => {
      toast.success(
        next ? "به علاقه‌مندی‌ها اضافه شد" : "از علاقه‌مندی‌ها حذف شد",
      );
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
    onError: (mutationError) =>
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : "عملیات علاقه‌مندی ناموفق بود",
      ),
  });

  const toggleFavorite = () => {
    favoriteMutation.mutate(!isFavorite);
  };

  const images = useMemo(() => {
    if (!product) return [];
    const gallery = [...(product.productGalleries ?? product.galleries ?? [])]
      .sort((a, b) => (a.displayPriority ?? 0) - (b.displayPriority ?? 0))
      .map(getImage)
      .filter(Boolean);
    return [
      ...new Set([getFileUrl(product.image), ...gallery].filter(Boolean)),
    ];
  }, [product]);

  const features = product?.productFeatures ?? product?.features ?? [];
  const colors = product?.colors ?? product?.productColors ?? [];
  const relatedProducts = extractProducts(productsData)
    .filter((item) => item.id !== productId && item.status !== false)
    .slice(0, 4);

  const addToCart = () => {
    if (!product) return;
    addItem({
      id: String(product.id),
      name: product.title,
      price: product.price,
      quantity,
      image: images[0] ?? "",
    });
    toast.success(`${quantity} عدد «${product.title}» به سبد خرید اضافه شد`);
  };

  const shareProduct = async () => {
    if (!product) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.title, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("لینک محصول کپی شد");
      }
    } catch {
      // User cancellation does not require an error message.
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#fffafb] px-4 py-10" dir="rtl">
        <div className="mx-auto grid max-w-7xl animate-pulse gap-8 lg:grid-cols-2">
          <div className="aspect-square rounded-[2rem] bg-slate-100" />
          <div className="space-y-5 py-8">
            <div className="h-6 w-32 rounded bg-slate-100" />
            <div className="h-12 w-4/5 rounded bg-slate-100" />
            <div className="h-24 rounded bg-slate-100" />
            <div className="h-48 rounded-3xl bg-slate-100" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#fffafb] px-4" dir="rtl">
        <div className="max-w-md text-center">
          <PackageSearch className="mx-auto size-20 text-slate-200" />
          <h1 className="mt-6 text-2xl font-black">محصول پیدا نشد</h1>
          <p className="mt-3 text-sm leading-7 text-slate-500">
            اطلاعات این محصول در دسترس نیست یا هنگام دریافت آن مشکلی پیش آمده است.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <Button variant="outline" onClick={() => refetch()}>تلاش دوباره</Button>
            <Button asChild className="bg-rose-600 text-white hover:bg-rose-700">
              <Link href="/products">همه محصولات</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  const mainImage = images[selectedImage] ?? "";
  const brand = getBrand(product);

  return (
    <main className="bg-[#fffafb] text-slate-900" dir="rtl">
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-center gap-2 text-xs text-slate-400">
          <Link href="/" className="hover:text-rose-600">خانه</Link>
          <ChevronLeft className="size-3" />
          <Link href="/products" className="hover:text-rose-600">محصولات</Link>
          <ChevronLeft className="size-3" />
          <span className="line-clamp-1">{product.title}</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="grid gap-4 sm:grid-cols-[88px_1fr]">
            {images.length > 1 && (
              <div className="order-2 flex gap-3 overflow-x-auto sm:order-1 sm:flex-col">
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    onClick={() => setSelectedImage(index)}
                    className={`relative aspect-square w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-white bg-contain bg-center bg-no-repeat transition ${selectedImage === index ? "border-rose-600" : "border-transparent hover:border-slate-300"}`}
                    style={{ backgroundImage: `url(${image})` }}
                    aria-label={`نمایش تصویر ${index + 1}`}
                  />
                ))}
              </div>
            )}
            <div
              className="order-1 relative flex aspect-square items-center justify-center overflow-hidden rounded-[2rem] border border-slate-200 bg-white bg-contain bg-center bg-no-repeat sm:order-2"
              style={mainImage ? { backgroundImage: `url(${mainImage})` } : undefined}
            >
              {!mainImage && <ShoppingBag className="size-24 text-slate-200" />}
              <Badge className={`absolute right-5 top-5 ${product.status === false ? "bg-slate-200 text-slate-600" : "bg-emerald-100 text-emerald-700"}`}>
                {product.status === false ? "ناموجود" : "آماده ارسال"}
              </Badge>
              <div className="absolute left-5 top-5 flex gap-2">
                <button
                  type="button"
                  onClick={toggleFavorite}
                  disabled={favoriteMutation.isPending}
                  className={`flex size-10 items-center justify-center rounded-full border bg-white shadow-sm transition ${isFavorite ? "border-red-200 text-red-500" : "border-slate-200 text-slate-500 hover:text-red-500"}`}
                  aria-label={isFavorite ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
                >
                  <Heart className={`size-5 ${isFavorite ? "fill-current" : ""}`} />
                </button>
                <button
                  type="button"
                  onClick={shareProduct}
                  className="flex size-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:text-rose-600"
                  aria-label="اشتراک‌گذاری محصول"
                >
                  <Share2 className="size-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col py-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              {brand && <Badge variant="secondary">{brand}</Badge>}
              {product.code && <span>کد محصول: {product.code}</span>}
              {product.viewCount !== undefined && <span>· {product.viewCount} بازدید</span>}
            </div>
            <h1 className="mt-5 text-3xl font-black leading-[1.45] sm:text-4xl">{product.title}</h1>
            {product.shortDescription && (
              <p className="mt-5 text-sm leading-8 text-slate-500 sm:text-base">{product.shortDescription}</p>
            )}

            {colors.length > 0 && (
              <div className="mt-7 border-t border-slate-200 pt-6">
                <h2 className="text-sm font-bold">انتخاب رنگ</h2>
                <div className="mt-3 flex flex-wrap gap-3">
                  {colors.map((color, index) => {
                    const colorId = color.id ?? index;
                    const colorCode = color.colorCode ?? color.code ?? "#e2e8f0";
                    return (
                      <button
                        type="button"
                        key={colorId}
                        onClick={() => setSelectedColor(colorId)}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition ${selectedColor === colorId ? "border-rose-600 bg-rose-50 text-rose-700" : "border-slate-200 bg-white"}`}
                      >
                        <span className="size-5 rounded-full border border-black/10" style={{ backgroundColor: colorCode }} />
                        {color.colorName ?? color.name ?? "رنگ محصول"}
                        {selectedColor === colorId && <Check className="size-3" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-7 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">قیمت محصول</p>
                  <div className="mt-2">
                    <strong className="text-2xl font-black sm:text-3xl">{formatPrice(product.price)}</strong>
                    <span className="mr-2 text-sm text-slate-500">تومان</span>
                  </div>
                </div>
                {product.sellCount !== undefined && (
                  <span className="text-xs text-slate-400">{product.sellCount} فروش</span>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <div className="flex h-12 items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-2 sm:w-32">
                  <button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} className="flex size-8 items-center justify-center" aria-label="کاهش تعداد">
                    <Minus className="size-4" />
                  </button>
                  <strong>{new Intl.NumberFormat("fa-IR").format(quantity)}</strong>
                  <button type="button" onClick={() => setQuantity((current) => Math.min(20, current + 1))} className="flex size-8 items-center justify-center" aria-label="افزایش تعداد">
                    <Plus className="size-4" />
                  </button>
                </div>
                <Button
                  type="button"
                  size="lg"
                  className="h-12 flex-1 bg-rose-600 text-white hover:bg-rose-700"
                  disabled={product.status === false}
                  onClick={addToCart}
                >
                  <ShoppingBag /> {product.status === false ? "ناموجود" : "افزودن به سبد خرید"}
                </Button>
              </div>

              <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
                {[
                  [Truck, "ارسال سریع"],
                  [ShieldCheck, "ضمانت اصالت"],
                  [RotateCcw, "۷ روز بازگشت"],
                ].map(([Icon, label]) => {
                  const FeatureIcon = Icon as typeof Truck;
                  return (
                    <div key={label as string} className="flex items-center gap-2 text-xs text-slate-500">
                      <FeatureIcon className="size-4 text-rose-600" /> {label as string}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 overflow-x-auto border-b border-slate-200">
            {[
              ["description", "معرفی محصول"],
              ["features", `ویژگی‌ها${features.length ? ` (${features.length})` : ""}`],
              ["shipping", "ارسال و بازگشت"],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                onClick={() => setActiveTab(value as typeof activeTab)}
                className={`shrink-0 border-b-2 px-5 py-4 text-sm font-bold transition ${activeTab === value ? "border-rose-600 text-rose-600" : "border-transparent text-slate-500"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="max-w-4xl py-10">
            {activeTab === "description" && (
              <div>
                <h2 className="text-2xl font-black">درباره {product.title}</h2>
                <p className="mt-5 whitespace-pre-line text-sm leading-8 text-slate-600 sm:text-base">
                  {product.description || product.shortDescription || "توضیحات تکمیلی برای این محصول ثبت نشده است."}
                </p>
              </div>
            )}
            {activeTab === "features" && (
              <div>
                <h2 className="text-2xl font-black">مشخصات و ویژگی‌ها</h2>
                {features.length ? (
                  <dl className="mt-7 overflow-hidden rounded-2xl border border-slate-200">
                    {features.map((feature, index) => (
                      <div key={feature.id ?? index} className="grid gap-2 border-b border-slate-100 px-5 py-4 last:border-0 sm:grid-cols-[220px_1fr]">
                        <dt className="text-sm text-slate-500">{feature.featureTitle ?? feature.title ?? feature.name ?? `ویژگی ${index + 1}`}</dt>
                        <dd className="text-sm font-bold">{feature.featureValue ?? feature.value ?? "—"}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-5 text-sm text-slate-500">ویژگی تکمیلی برای این محصول ثبت نشده است.</p>
                )}
              </div>
            )}
            {activeTab === "shipping" && (
              <div>
                <h2 className="text-2xl font-black">ارسال مطمئن و خرید آسوده</h2>
                <div className="mt-7 grid gap-4 sm:grid-cols-3">
                  {[
                    [PackageCheck, "بسته‌بندی امن", "محصول با بسته‌بندی مناسب و محافظت‌شده ارسال می‌شود."],
                    [Truck, "پیگیری ارسال", "پس از تحویل به شرکت حمل، کد پیگیری برای شما ارسال می‌شود."],
                    [BadgeCheck, "مهلت بازگشت", "در صورت وجود شرایط بازگشت، تا ۷ روز امکان ثبت درخواست دارید."],
                  ].map(([Icon, title, text]) => {
                    const InfoIcon = Icon as typeof Truck;
                    return (
                      <div key={title as string} className="rounded-2xl bg-slate-50 p-5">
                        <InfoIcon className="size-6 text-rose-600" />
                        <h3 className="mt-4 font-bold">{title as string}</h3>
                        <p className="mt-2 text-xs leading-6 text-slate-500">{text as string}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <span className="text-sm font-bold text-rose-600">پیشنهادهای بیشتر</span>
              <h2 className="mt-2 text-2xl font-black sm:text-3xl">محصولات مرتبط</h2>
            </div>
            <Link href="/products" className="hidden items-center gap-2 text-sm font-bold text-rose-600 sm:flex">
              مشاهده همه <ArrowLeft className="size-4" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => {
              const imageUrl = getFileUrl(item.image);

              return (
              <Link key={item.id} href={`/products/${item.id}`} className="group overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5">
                <div
                  className="flex aspect-square items-center justify-center bg-slate-50 bg-contain bg-center bg-no-repeat"
                  style={
                    imageUrl
                      ? { backgroundImage: `url("${imageUrl}")` }
                      : undefined
                  }
                >
                  {!imageUrl && <ShoppingBag className="size-14 text-slate-200" />}
                </div>
                <div className="p-5">
                  <h3 className="line-clamp-1 font-bold group-hover:text-rose-600">{item.title}</h3>
                  <p className="mt-4 font-black">{formatPrice(item.price)} <span className="text-xs font-normal text-slate-500">تومان</span></p>
                </div>
              </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
