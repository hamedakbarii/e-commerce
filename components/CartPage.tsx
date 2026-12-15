"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  Minus,
  PackageCheck,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { getFileUrl } from "@/services/fileStoreService";
import { useCartStore, type CartItem } from "@/store/cartStore";
import { Button } from "@/components/ui/button";

const FREE_SHIPPING_THRESHOLD = 2_000_000;
const SHIPPING_COST = 90_000;

function formatPrice(price: number) {
  return new Intl.NumberFormat("fa-IR").format(price);
}

export default function CartPage() {
  const {
    items,
    hasHydrated,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
  } = useCartStore();

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const remainingForFreeShipping = Math.max(
    FREE_SHIPPING_THRESHOLD - subtotal,
    0,
  );
  const shipping =
    items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : SHIPPING_COST;
  const total = subtotal + shipping;
  const progress = Math.min(
    (subtotal / FREE_SHIPPING_THRESHOLD) * 100,
    100,
  );

  const removeWithUndo = (item: CartItem) => {
    removeItem(item.id);
    toast.success(`«${item.name}» از سبد حذف شد`, {
      action: {
        label: "بازگردانی",
        onClick: () => addItem(item),
      },
    });
  };

  if (!hasHydrated) {
    return (
      <main className="min-h-screen bg-[#fffafb] px-4 py-10" dir="rtl">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-10 w-52 rounded bg-rose-100" />
          <div className="mt-8 grid gap-7 lg:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              {Array.from({ length: 2 }).map((_, index) => (
                <div key={index} className="h-44 rounded-3xl bg-white" />
              ))}
            </div>
            <div className="h-96 rounded-3xl bg-white" />
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#fffafb] px-4 py-16" dir="rtl">
        <div className="max-w-lg text-center">
          <div className="mx-auto flex size-28 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <ShoppingBag className="size-12" />
          </div>
          <h1 className="mt-7 text-3xl font-black">سبد خریدت هنوز خالی است</h1>
          <p className="mt-4 text-sm leading-8 text-slate-500">
            محصولات آشاپ را ببین و هر چیزی که دوست داشتی به سبد خرید اضافه کن؛
            انتخاب‌هایت روی همین دستگاه نگهداری می‌شوند.
          </p>
          <Button asChild size="lg" className="mt-8 h-12 bg-rose-600 px-7 text-white hover:bg-rose-700">
            <Link href="/products">
              مشاهده محصولات <ArrowLeft />
            </Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffafb] text-slate-900" dir="rtl">
      <section className="border-b border-rose-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Link href="/" className="hover:text-rose-600">خانه</Link>
            <ChevronLeft className="size-3" />
            <span>سبد خرید</span>
          </div>
          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-black sm:text-4xl">سبد خرید</h1>
              <p className="mt-3 text-sm text-slate-500">
                {new Intl.NumberFormat("fa-IR").format(items.length)} محصول در سبد شماست
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clearCart();
                toast.success("سبد خرید خالی شد");
              }}
              className="flex w-fit items-center gap-2 text-sm font-bold text-slate-400 transition hover:text-red-600"
            >
              <Trash2 className="size-4" /> حذف همه
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-7 rounded-3xl border border-rose-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
              {remainingForFreeShipping === 0 ? (
                <Check className="size-5" />
              ) : (
                <Truck className="size-5" />
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold">
                {remainingForFreeShipping === 0
                  ? "ارسال سفارش شما رایگان شد!"
                  : `${formatPrice(remainingForFreeShipping)} تومان تا ارسال رایگان`}
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-rose-100">
                <div
                  className="h-full rounded-full bg-rose-600 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid items-start gap-7 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {items.map((item) => {
              const imageUrl = getFileUrl(item.image);

              return (
              <article
                key={item.id}
                className="grid gap-5 rounded-3xl border border-rose-100 bg-white p-4 shadow-sm sm:grid-cols-[150px_1fr] sm:p-5"
              >
                <Link
                  href={`/products/${item.id}`}
                  className="flex aspect-square items-center justify-center rounded-2xl bg-[#fff5f7] bg-contain bg-center bg-no-repeat"
                  style={
                    imageUrl
                      ? { backgroundImage: `url("${imageUrl}")` }
                      : undefined
                  }
                  aria-label={`مشاهده ${item.name}`}
                >
                  {!imageUrl && <ShoppingBag className="size-12 text-rose-200" />}
                </Link>

                <div className="flex min-w-0 flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link href={`/products/${item.id}`}>
                        <h2 className="font-extrabold leading-7 transition hover:text-rose-600">
                          {item.name}
                        </h2>
                      </Link>
                      <p className="mt-2 flex items-center gap-2 text-xs text-emerald-600">
                        <Check className="size-3" /> موجود و آماده ارسال
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeWithUndo(item)}
                      className="flex size-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                      aria-label={`حذف ${item.name}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-col justify-between gap-5 pt-6 sm:flex-row sm:items-end">
                    <div className="flex h-11 w-32 items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="flex size-8 items-center justify-center"
                        aria-label="کاهش تعداد"
                      >
                        <Minus className="size-4" />
                      </button>
                      <strong>{new Intl.NumberFormat("fa-IR").format(item.quantity)}</strong>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, Math.min(20, item.quantity + 1))}
                        className="flex size-8 items-center justify-center"
                        aria-label="افزایش تعداد"
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>
                    <div className="text-left">
                      {item.quantity > 1 && (
                        <p className="mb-1 text-xs text-slate-400">
                          هر عدد {formatPrice(item.price)} تومان
                        </p>
                      )}
                      <strong className="text-xl">
                        {formatPrice(item.price * item.quantity)}
                      </strong>
                      <span className="mr-1 text-xs text-slate-500">تومان</span>
                    </div>
                  </div>
                </div>
              </article>
              );
            })}

            <Button asChild variant="outline" className="h-11 rounded-xl bg-white">
              <Link href="/products">
                <ArrowLeft className="rotate-180" /> ادامه خرید
              </Link>
            </Button>
          </div>

          <aside className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm lg:sticky lg:top-32">
            <h2 className="text-xl font-black">خلاصه سفارش</h2>
            <dl className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">قیمت کالاها</dt>
                <dd className="font-bold">{formatPrice(subtotal)} تومان</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">هزینه ارسال</dt>
                <dd className={shipping === 0 ? "font-bold text-emerald-600" : "font-bold"}>
                  {shipping === 0 ? "رایگان" : `${formatPrice(shipping)} تومان`}
                </dd>
              </div>
              <div className="flex items-end justify-between gap-4 border-t border-rose-100 pt-5">
                <dt className="font-extrabold">مبلغ قابل پرداخت</dt>
                <dd className="text-left">
                  <strong className="text-2xl font-black text-rose-600">{formatPrice(total)}</strong>
                  <span className="mr-1 text-xs text-slate-500">تومان</span>
                </dd>
              </div>
            </dl>

            <Button
              asChild
              size="lg"
              className="mt-7 h-12 w-full bg-rose-600 text-white hover:bg-rose-700"
            >
              <Link href="/checkout">
                ادامه فرایند خرید <ArrowLeft />
              </Link>
            </Button>

            <div className="mt-6 space-y-3 border-t border-rose-100 pt-5">
              {[
                [ShieldCheck, "پرداخت امن"],
                [PackageCheck, "بسته‌بندی مطمئن"],
                [RotateCcw, "۷ روز ضمانت بازگشت"],
              ].map(([Icon, label]) => {
                const InfoIcon = Icon as typeof ShieldCheck;
                return (
                  <div key={label as string} className="flex items-center gap-3 text-xs text-slate-500">
                    <InfoIcon className="size-4 text-rose-600" /> {label as string}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
