"use client";

import Link from "next/link";
import {
  FaBox,
  FaChartLine,
  FaDollarSign,
  FaEye,
  FaShoppingCart,
  FaTachometerAlt,
  FaClock,
} from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAdminDashboard } from "@/hooks/useAdminDashboard";
import { useAuthStore } from "@/store/authStore";
import { orderStatus } from "@/services/profileService";

const money = new Intl.NumberFormat("fa-IR");
const dateFormat = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" });

function formatMoney(value: number) {
  return money.format(Math.round(value));
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date);
}

function monthLabel(year: number, month: number) {
  const date = new Date(year, Math.max(month - 1, 0), 1);
  return new Intl.DateTimeFormat("fa-IR", { month: "long" }).format(date);
}

export default function AdminDashboard() {
  const userName = useAuthStore((state) => state.user?.name);
  const { data, isLoading, error, refetch } = useAdminDashboard();

  const stats = [
    {
      title: "کل محصولات",
      value: money.format(data?.totalProducts ?? 0),
      icon: FaBox,
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
    },
    {
      title: "کل درآمد",
      value: `${formatMoney(data?.totalRevenue ?? 0)} تومان`,
      icon: FaDollarSign,
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-600",
    },
    {
      title: "درآمد امروز",
      value: `${formatMoney(data?.todayRevenue ?? 0)} تومان`,
      icon: FaChartLine,
      bgColor: "bg-amber-50",
      textColor: "text-amber-600",
    },
    {
      title: "سفارش‌های امروز",
      value: money.format(data?.ordersToday ?? 0),
      icon: FaShoppingCart,
      bgColor: "bg-purple-50",
      textColor: "text-purple-600",
    },
  ];

  const monthlyRevenue = data?.monthlyRevenue ?? [];
  const maxRevenue = Math.max(...monthlyRevenue.map((item) => item.revenue), 1);
  const bestSelling = data?.bestSellingProducts ?? [];
  const recentOrders = data?.recentOrders ?? [];

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            خوش آمدید{userName ? `، ${userName}` : ""}
          </h1>
          <p className="text-gray-500 mt-1">
            خلاصه وضعیت فروشگاه بر اساس آخرین داده‌ها
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link href="/admin/products/new">محصول جدید</Link>
          </Button>
          <Button asChild>
            <Link href="/admin/reports">گزارش کامل</Link>
          </Button>
        </div>
      </div>

      {error ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FaTachometerAlt className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 text-sm text-red-600">
              {error instanceof Error
                ? error.message
                : "دریافت آمار داشبورد ناموفق بود"}
            </p>
            <Button variant="outline" className="mt-4" onClick={() => refetch()}>
              تلاش دوباره
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <Card key={stat.title} className="hover:shadow-lg transition-all">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-gray-500 text-sm">{stat.title}</p>
                      {isLoading ? (
                        <div className="mt-2 h-7 w-24 animate-pulse rounded bg-gray-100" />
                      ) : (
                        <p className="text-2xl font-bold mt-2">{stat.value}</p>
                      )}
                    </div>
                    <div className={`${stat.bgColor} p-3 rounded-full`}>
                      <stat.icon className={`h-6 w-6 ${stat.textColor}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>درآمد ماهانه</CardTitle>
                <p className="text-sm text-gray-500">
                  مبالغ {monthlyRevenue.length || 5} ماه اخیر به تومان
                </p>
              </CardHeader>
              <CardContent>
                {monthlyRevenue.length === 0 ? (
                  <p className="py-16 text-center text-sm text-gray-500">
                    داده‌ای برای نمایش وجود ندارد.
                  </p>
                ) : (
                  <div className="flex h-72 items-end gap-3">
                    {monthlyRevenue.map((item) => (
                      <div
                        key={`${item.year}-${item.month}`}
                        className="flex flex-1 flex-col items-center gap-2"
                      >
                        <span className="text-[11px] font-semibold text-gray-600">
                          {formatMoney(item.revenue)}
                        </span>
                        <div className="flex h-full w-full items-end">
                          <div
                            className="w-full rounded-t-lg bg-linear-to-t from-primary/40 to-primary transition-all"
                            style={{
                              height: `${Math.max(
                                (item.revenue / maxRevenue) * 100,
                                item.revenue > 0 ? 6 : 2,
                              )}%`,
                            }}
                            title={`${monthLabel(item.year, item.month)}: ${formatMoney(item.revenue)} تومان`}
                          />
                        </div>
                        <span className="text-xs text-gray-500">
                          {monthLabel(item.year, item.month)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>محصولات پرفروش</CardTitle>
                <p className="text-sm text-gray-500">بر اساس تعداد فروش</p>
              </CardHeader>
              <CardContent>
                {bestSelling.length === 0 ? (
                  <p className="py-16 text-center text-sm text-gray-500">
                    داده‌ای برای نمایش وجود ندارد.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {bestSelling.map((product) => (
                      <Link
                        key={product.productId}
                        href={`/products/${product.productId}`}
                        className="flex items-center justify-between gap-3 rounded-lg p-3 transition hover:bg-gray-50"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                            <FaBox className="h-5 w-5 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {product.title || `محصول #${product.productId}`}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              فروش: {money.format(product.quantitySold)} عدد
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-emerald-600">
                          {formatMoney(product.revenue)} تومان
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
                <div className="mt-4 border-t pt-4">
                  <Button variant="ghost" className="w-full" asChild>
                    <Link href="/admin/products">مشاهده همه محصولات</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>سفارش‌های اخیر</CardTitle>
                <p className="mt-1 text-sm text-gray-500">
                  آخرین سفارش‌های ثبت‌شده
                </p>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/orders">
                  مشاهده همه <FaEye className="mr-1 inline h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentOrders.length === 0 ? (
                <p className="py-10 text-center text-sm text-gray-500">
                  سفارشی ثبت نشده است.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="p-3 text-right text-sm font-semibold text-gray-600">
                          شماره سفارش
                        </th>
                        <th className="p-3 text-right text-sm font-semibold text-gray-600">
                          مبلغ
                        </th>
                        <th className="p-3 text-right text-sm font-semibold text-gray-600">
                          وضعیت
                        </th>
                        <th className="p-3 text-right text-sm font-semibold text-gray-600">
                          تاریخ
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map((order) => {
                        const status = orderStatus(order.status);
                        return (
                          <tr
                            key={order.id}
                            className="border-b last:border-0 hover:bg-gray-50"
                          >
                            <td className="p-3 font-mono text-xs">
                              #{order.id}
                            </td>
                            <td className="p-3 text-sm font-semibold">
                              {formatMoney(order.totalAmount)} تومان
                            </td>
                            <td className="p-3">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs ${status.className}`}
                              >
                                <FaClock className="h-3 w-3" />
                                {status.label}
                              </span>
                            </td>
                            <td className="p-3 text-sm text-gray-600">
                              {formatDate(order.createdAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
