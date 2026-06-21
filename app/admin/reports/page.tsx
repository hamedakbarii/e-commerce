"use client";

import { useState } from "react";
import {
  FaChartLine,
  FaChartBar,
  FaChartPie,
  FaDownload,
  FaCalendar,
  FaShoppingCart,
  FaUsers,
  FaDollarSign,
  FaBox,
  FaEye,
  FaArrowUp,
  FaArrowDown,
  FaFileInvoice,
  FaStore,
  FaUser,
  FaStar,
  FaTruck,
} from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminReports() {
  const [period, setPeriod] = useState("this-month");
  const [isLoading, setIsLoading] = useState(false);

  // ===== داده‌های نمونه =====
  const summaryStats = [
    {
      title: "فروش کل",
      value: "$45,678",
      change: "+12.5%",
      trend: "up",
      icon: FaDollarSign,
      color: "bg-green-500",
    },
    {
      title: "تعداد سفارشات",
      value: "1,234",
      change: "+8.2%",
      trend: "up",
      icon: FaShoppingCart,
      color: "bg-blue-500",
    },
    {
      title: "کاربران جدید",
      value: "456",
      change: "-2.3%",
      trend: "down",
      icon: FaUsers,
      color: "bg-purple-500",
    },
    {
      title: "محصولات پرفروش",
      value: "89",
      change: "+15.7%",
      trend: "up",
      icon: FaBox,
      color: "bg-yellow-500",
    },
  ];

  // ===== فروش روزانه (آخرین ۷ روز) =====
  const dailySales = [
    { day: "شنبه", sales: 2345 },
    { day: "یکشنبه", sales: 3456 },
    { day: "دوشنبه", sales: 4567 },
    { day: "سه‌شنبه", sales: 3234 },
    { day: "چهارشنبه", sales: 5678 },
    { day: "پنجشنبه", sales: 6789 },
    { day: "جمعه", sales: 7890 },
  ];

  // ===== محصولات پرفروش =====
  const topProducts = [
    {
      id: 1,
      name: "هدفون بی سیم سونی",
      sales: 234,
      revenue: 23400,
      growth: 15,
    },
    { id: 2, name: "ساعت هوشمند اپل", sales: 187, revenue: 37400, growth: 8 },
    { id: 3, name: "کیف لپ تاپ برند", sales: 156, revenue: 4680, growth: 22 },
    { id: 4, name: "پاور بانک ۲۰۰۰۰", sales: 134, revenue: 6700, growth: 5 },
    { id: 5, name: "موس بی سیم", sales: 123, revenue: 3690, growth: 12 },
  ];

  // ===== دسته‌بندی‌های پرفروش =====
  const topCategories = [
    { name: "الکترونیک", sales: 5678, percentage: 35 },
    { name: "پوشاک", sales: 3456, percentage: 22 },
    { name: "کتاب", sales: 2345, percentage: 15 },
    { name: "خانه و آشپزخانه", sales: 1890, percentage: 12 },
    { name: "ورزشی", sales: 1234, percentage: 8 },
  ];

  // ===== سفارشات اخیر =====
  const recentOrders = [
    {
      id: "ORD-001",
      customer: "احمد رضایی",
      amount: 89.99,
      status: "delivered",
      date: "۱۴۰۳/۰۳/۲۱",
      items: 2,
    },
    {
      id: "ORD-002",
      customer: "سارا محمدی",
      amount: 45.5,
      status: "processing",
      date: "۱۴۰۳/۰۳/۲۱",
      items: 1,
    },
    {
      id: "ORD-003",
      customer: "علی کریمی",
      amount: 199.99,
      status: "pending",
      date: "۱۴۰۳/۰۳/۲۰",
      items: 3,
    },
  ];

  // ===== امار بازدید =====
  const trafficStats = [
    { source: "مستقیم", visits: 4567, percentage: 34 },
    { source: "گوگل", visits: 3456, percentage: 26 },
    { source: "اینستاگرام", visits: 2345, percentage: 18 },
    { source: "ایمیل", visits: 1234, percentage: 10 },
    { source: "سایر", visits: 876, percentage: 12 },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-700";
      case "processing":
        return "bg-blue-100 text-blue-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "delivered":
        return "تحویل شده";
      case "processing":
        return "در حال پردازش";
      case "pending":
        return "در انتظار";
      default:
        return status;
    }
  };

  const handleExport = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      alert("گزارش با موفقیت دانلود شد!");
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">گزارشات و آمار</h1>
          <p className="text-gray-500 mt-1">
            تحلیل کامل فروش، محصولات و عملکرد فروشگاه
          </p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <select
            className="border rounded-lg px-3 py-2"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="today">امروز</option>
            <option value="this-week">این هفته</option>
            <option value="this-month">این ماه</option>
            <option value="this-year">امسال</option>
          </select>
          <Button onClick={handleExport} disabled={isLoading}>
            <FaDownload className="ml-2 h-4 w-4" />
            {isLoading ? "در حال دریافت..." : "خروجی PDF"}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">{stat.title}</p>
                  <p className="text-2xl font-bold mt-2">{stat.value}</p>
                  <div
                    className={`flex items-center gap-1 mt-2 text-sm ${
                      stat.trend === "up" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {stat.trend === "up" ? (
                      <FaArrowUp className="h-3 w-3" />
                    ) : (
                      <FaArrowDown className="h-3 w-3" />
                    )}
                    <span>{stat.change}</span>
                    <span className="text-gray-500">نسبت به قبل</span>
                  </div>
                </div>
                <div className={`${stat.color} p-3 rounded-full`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="sales" className="space-y-4">
        <TabsList>
          <TabsTrigger value="sales" className="gap-2">
            <FaChartLine className="h-4 w-4" />
            فروش
          </TabsTrigger>
          <TabsTrigger value="products" className="gap-2">
            <FaBox className="h-4 w-4" />
            محصولات
          </TabsTrigger>
          <TabsTrigger value="customers" className="gap-2">
            <FaUsers className="h-4 w-4" />
            مشتریان
          </TabsTrigger>
          <TabsTrigger value="traffic" className="gap-2">
            <FaEye className="h-4 w-4" />
            بازدیدها
          </TabsTrigger>
        </TabsList>

        {/* ====== تب فروش ====== */}
        <TabsContent value="sales" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* نمودار فروش روزانه */}
            <Card>
              <CardHeader>
                <CardTitle>فروش روزانه</CardTitle>
                <p className="text-sm text-gray-500">۷ روز گذشته</p>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-end gap-2">
                  {dailySales.map((item, index) => {
                    const max = Math.max(...dailySales.map((d) => d.sales));
                    const height = (item.sales / max) * 100;
                    return (
                      <div
                        key={index}
                        className="flex-1 flex flex-col items-center gap-2"
                      >
                        <div
                          className="w-full bg-gradient-to-t from-primary/20 to-primary rounded-t"
                          style={{ height: `${height}%` }}
                        />
                        <span className="text-xs text-gray-500">
                          {item.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* فروش بر اساس دسته‌بندی */}
            <Card>
              <CardHeader>
                <CardTitle>فروش بر اساس دسته‌بندی</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topCategories.map((cat, index) => (
                    <div key={index}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{cat.name}</span>
                        <span>${cat.sales.toLocaleString()}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{ width: `${cat.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* جدول سفارشات اخیر */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>سفارشات اخیر</CardTitle>
              <Button variant="ghost" size="sm">
                مشاهده همه
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-right p-3 text-sm font-semibold text-gray-600">
                        شماره سفارش
                      </th>
                      <th className="text-right p-3 text-sm font-semibold text-gray-600">
                        مشتری
                      </th>
                      <th className="text-right p-3 text-sm font-semibold text-gray-600">
                        تاریخ
                      </th>
                      <th className="text-right p-3 text-sm font-semibold text-gray-600">
                        مبلغ
                      </th>
                      <th className="text-right p-3 text-sm font-semibold text-gray-600">
                        وضعیت
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="border-b hover:bg-gray-50">
                        <td className="p-3 text-sm font-mono">{order.id}</td>
                        <td className="p-3 text-sm">{order.customer}</td>
                        <td className="p-3 text-sm">{order.date}</td>
                        <td className="p-3 text-sm font-semibold">
                          ${order.amount}
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${getStatusBadge(
                              order.status,
                            )}`}
                          >
                            {getStatusText(order.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ====== تب محصولات ====== */}
        <TabsContent value="products" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>محصولات پرفروش</CardTitle>
              <p className="text-sm text-gray-500">
                بر اساس تعداد فروش در ماه جاری
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <span className="text-sm font-bold text-gray-400 w-6">
                        #{index + 1}
                      </span>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-gray-500">
                          فروش: {product.sales} عدد • درآمد: $
                          {product.revenue.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded">
                        +{product.growth}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ====== تب مشتریان ====== */}
        <TabsContent value="customers" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <FaUsers className="h-8 w-8 text-primary mx-auto mb-3" />
                <p className="text-2xl font-bold">1,234</p>
                <p className="text-sm text-gray-500">کل مشتریان</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <FaUser className="h-8 w-8 text-green-500 mx-auto mb-3" />
                <p className="text-2xl font-bold">456</p>
                <p className="text-sm text-gray-500">مشتریان جدید</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <FaStar className="h-8 w-8 text-yellow-500 mx-auto mb-3" />
                <p className="text-2xl font-bold">4.8</p>
                <p className="text-sm text-gray-500">میانگین امتیاز</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>مشتریان برتر</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 border-b"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="font-bold text-primary">{i}</span>
                      </div>
                      <div>
                        <p className="font-medium">مشتری نمونه {i}</p>
                        <p className="text-sm text-gray-500">
                          {i * 12} سفارش • ${(i * 234).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, j) => (
                        <FaStar
                          key={j}
                          className={`h-4 w-4 ${
                            j < 5 ? "text-yellow-400" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ====== تب بازدیدها ====== */}
        <TabsContent value="traffic" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>منابع بازدید</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {trafficStats.map((item, index) => (
                    <div key={index}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{item.source}</span>
                        <span>
                          {item.visits.toLocaleString()} ({item.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>آمار کلی بازدید</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded text-center">
                    <p className="text-2xl font-bold">45,678</p>
                    <p className="text-sm text-gray-500">کل بازدید</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded text-center">
                    <p className="text-2xl font-bold">12,345</p>
                    <p className="text-sm text-gray-500">بازدیدکننده یگانه</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded text-center">
                    <p className="text-2xl font-bold">3.2</p>
                    <p className="text-sm text-gray-500">
                      میانگین زمان (دقیقه)
                    </p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded text-center">
                    <p className="text-2xl font-bold">67%</p>
                    <p className="text-sm text-gray-500">نرخ بازگشت</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
