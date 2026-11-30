"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Package, PackageSearch, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProducts } from "@/hooks/useProducts";
import {
  orderStatus,
  profileService,
  type MyOrder,
} from "@/services/profileService";
import { useAuthStore } from "@/store/authStore";

interface ProductSummary {
  id: number;
  title: string;
}

function extractProducts(response: unknown): ProductSummary[] {
  const value = response as
    | { data?: ProductSummary[] | { list?: ProductSummary[] }; list?: ProductSummary[] }
    | ProductSummary[]
    | null;

  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return [];
  if (Array.isArray(value.data)) return value.data;
  if (value.data && Array.isArray(value.data.list)) return value.data.list;
  return Array.isArray(value.list) ? value.list : [];
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("fa-IR").format(price);
}

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(date);
}

function OrderCard({
  order,
  titles,
}: {
  order: MyOrder;
  titles: Map<number, string>;
}) {
  const status = orderStatus(order.status);

  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <p className="font-extrabold">
            سفارش #{formatPrice(order.displayId)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {formatDate(order.createdAt)}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      {order.items.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {order.items.map((item) => (
            <li
              key={item.id || item.productId}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                  <Package className="size-4" />
                </span>
                <Link
                  href={`/products/${item.productId}`}
                  className="truncate hover:text-rose-600"
                >
                  {titles.get(item.productId) ?? `محصول #${item.productId}`}
                </Link>
                <span className="shrink-0 text-xs text-slate-400">
                  × {formatPrice(item.quantity)}
                </span>
              </span>
              <span className="shrink-0 text-xs text-slate-500">
                {formatPrice(item.totalPrice || item.unitPrice * item.quantity)}{" "}
                تومان
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-xs text-slate-400">
          کالایی برای این سفارش ثبت نشده است.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="space-y-1 text-xs text-slate-400">
          {order.trackingNumber && (
            <p>
              کد پیگیری:{" "}
              <span className="font-mono text-slate-600">
                {order.trackingNumber}
              </span>
            </p>
          )}
          {order.shippingAddress && (
            <p className="line-clamp-1">نشانی: {order.shippingAddress}</p>
          )}
        </div>
        <p className="text-sm">
          مبلغ کل:{" "}
          <strong className="text-lg">{formatPrice(order.totalAmount)}</strong>{" "}
          <span className="text-xs text-slate-500">تومان</span>
        </p>
      </div>
    </article>
  );
}

export default function OrdersPage() {
  const { isLoggedIn } = useAuthStore();
  const { data: orders = [], isLoading, error, refetch } = useQuery({
    queryKey: ["my-orders"],
    queryFn: () => profileService.getMyOrders(20),
    enabled: isLoggedIn,
    retry: false,
  });
  const { data: productsData } = useProducts();

  const titles = new Map(
    extractProducts(productsData).map((product) => [product.id, product.title]),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">سفارش‌های من</h2>
          <p className="mt-1 text-sm text-slate-500">
            وضعیت سفارش‌ها، کالاهای هر سفارش و کد پیگیری را اینجا ببینید.
          </p>
        </div>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="size-4" />
          به‌روزرسانی
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="h-44 animate-pulse rounded-3xl bg-slate-100"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <PackageSearch className="mx-auto size-12 text-slate-200" />
          <p className="mt-4 text-sm text-rose-600">
            {error instanceof Error ? error.message : "دریافت سفارش‌ها ناموفق بود"}
          </p>
          <Button variant="outline" className="mt-4" onClick={() => refetch()}>
            تلاش دوباره
          </Button>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <PackageSearch className="mx-auto size-12 text-slate-200" />
          <h3 className="mt-4 text-lg font-black">هنوز سفارشی ندارید</h3>
          <p className="mt-2 text-sm text-slate-500">
            اولین سفارش خود را ثبت کنید تا وضعیت آن را از همین صفحه پیگیری کنید.
          </p>
          <Button
            asChild
            className="mt-6 bg-rose-600 text-white hover:bg-rose-700"
          >
            <Link href="/products">مشاهده محصولات</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} titles={titles} />
          ))}
        </div>
      )}
    </div>
  );
}
