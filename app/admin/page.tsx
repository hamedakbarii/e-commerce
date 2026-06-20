"use client";

import { useState, useEffect } from "react";
import {
  FaBox,
  FaShoppingCart,
  FaUsers,
  FaDollarSign,
  FaEye,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaArrowUp,
  FaArrowDown,
  FaStar,
  FaChartLine,
  FaShoppingBag,
} from "@/components/Icons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function AdminDashboard() {
  const [adminName, setAdminName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const name = localStorage.getItem("userName") || "مدیر";
    setAdminName(name);
    setLoading(false);
  }, []);

  // آمار اصلی
  const stats = [
    {
      title: "کل محصولات",
      value: "1,234",
      change: "+12%",
      trend: "up",
      icon: FaBox,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
    },
    {
      title: "سفارشات امروز",
      value: "23",
      change: "+5%",
      trend: "up",
      icon: FaShoppingCart,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
    },
    {
      title: "کاربران جدید",
      value: "156",
      change: "-3%",
      trend: "down",
      icon: FaUsers,
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      textColor: "text-purple-600",
    },
    {
      title: "فروش امروز",
      value: "$12,345",
      change: "+18%",
      trend: "up",
      icon: FaDollarSign,
      color: "from-yellow-500 to-yellow-600",
      bgColor: "bg-yellow-50",
      textColor: "text-yellow-600",
    },
  ];

  // سفارشات اخیر
  const recentOrders = [
    {
      id: "ORD-001",
      customer: "احمد رضایی",
      amount: "$89.99",
      status: "delivered",
      date: "۱۴۰۳/۰۳/۲۱",
      items: 2,
    },
    {
      id: "ORD-002",
      customer: "سارا محمدی",
      amount: "$45.50",
      status: "processing",
      date: "۱۴۰۳/۰۳/۲۱",
      items: 1,
    },
    {
      id: "ORD-003",
      customer: "علی کریمی",
      amount: "$199.99",
      status: "pending",
      date: "۱۴۰۳/۰۳/۲۰",
      items: 3,
    },
    {
      id: "ORD-004",
      customer: "مریم حسینی",
      amount: "$67.00",
      status: "delivered",
      date: "۱۴۰۳/۰۳/۲۰",
      items: 2,
    },
    {
      id: "ORD-005",
      customer: "رضا نوری",
      amount: "$123.45",
      status: "cancelled",
      date: "۱۴۰۳/۰۳/۱۹",
      items: 1,
    },
  ];

  // محصولات پرفروش
  const topProducts = [
    {
      id: 1,
      name: "هدفون بی سیم سونی",
      sales: 234,
      revenue: "$23,400",
      growth: "+15%",
    },
    {
      id: 2,
      name: "ساعت هوشمند اپل",
      sales: 187,
      revenue: "$37,400",
      growth: "+8%",
    },
    {
      id: 3,
      name: "کیف لپ تاپ برند",
      sales: 156,
      revenue: "$4,680",
      growth: "+22%",
    },
    {
      id: 4,
      name: "پاور بانک ۲۰۰۰۰",
      sales: 134,
      revenue: "$6,700",
      growth: "+5%",
    },
  ];

  // فعالیت‌های اخیر
  const recentActivities = [
    {
      id: 1,
      action: "محصول جدید اضافه شد",
      user: "احمد رضایی",
      time: "۵ دقیقه پیش",
      type: "product",
    },
    {
      id: 2,
      action: "سفارش جدید ثبت شد",
      user: "سارا محمدی",
      time: "۱۵ دقیقه پیش",
      type: "order",
    },
    {
      id: 3,
      action: "کاربر جدید ثبت نام کرد",
      user: "علی کریمی",
      time: "۱ ساعت پیش",
      type: "user",
    },
    {
      id: 4,
      action: "محصول به‌روزرسانی شد",
      user: "مدیر سیستم",
      time: "۲ ساعت پیش",
      type: "product",
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "delivered":
        return {
          text: "تحویل شده",
          className: "bg-green-100 text-green-700",
          icon: FaCheckCircle,
        };
      case "processing":
        return {
          text: "در حال پردازش",
          className: "bg-blue-100 text-blue-700",
          icon: FaClock,
        };
      case "pending":
        return {
          text: "در انتظار",
          className: "bg-yellow-100 text-yellow-700",
          icon: FaClock,
        };
      case "cancelled":
        return {
          text: "لغو شده",
          className: "bg-red-100 text-red-700",
          icon: FaTimesCircle,
        };
      default:
        return {
          text: "نامشخص",
          className: "bg-gray-100 text-gray-700",
          icon: FaClock,
        };
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-2 text-gray-600">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            خوش آمدی، {adminName}!
          </h1>
          <p className="text-gray-500 mt-1">
            این خلاصه وضعیت فروشگاه شما در ۳۰ روز گذشته است
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link href="/admin/products/new">➕ محصول جدید</Link>
          </Button>
          <Button asChild>
            <Link href="/admin/reports">📊 گزارش کامل</Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card
            key={index}
            className="hover:shadow-lg transition-all duration-300"
          >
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
                    <span className="text-gray-500">از ماه قبل</span>
                  </div>
                </div>
                <div className={`${stat.bgColor} p-3 rounded-full`}>
                  <stat.icon className={`h-6 w-6 ${stat.textColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <Card>
          <CardHeader>
            <CardTitle>نمودار فروش ماهانه</CardTitle>
            <p className="text-sm text-gray-500">مقایسه فروش ۶ ماه گذشته</p>
          </CardHeader>
          <CardContent>
            <div className="h-80 flex items-center justify-center bg-linear-to-br from-gray-50 to-gray-100 rounded-lg">
              <div className="text-center">
                <FaChartLine className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">
                  نمودار فروش به زودی اضافه می‌شود
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  در حال اتصال به دیتابیس...
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle>محصولات پرفروش</CardTitle>
            <p className="text-sm text-gray-500">
              بر اساس تعداد فروش در ماه جاری
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 bg-linear-to-br from-primary/10 to-primary/5 rounded-lg flex items-center justify-center">
                      <FaBox className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{product.name}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-gray-500">
                          فروش: {product.sales} عدد
                        </span>
                        <span className="text-xs font-semibold text-primary">
                          {product.revenue}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                      {product.growth}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t">
              <Button variant="ghost" className="w-full" asChild>
                <Link href="/admin/products">مشاهده همه محصولات</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders & Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>سفارشات اخیر</CardTitle>
              <p className="text-sm text-gray-500 mt-1">
                آخرین سفارشات ثبت شده
              </p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/orders">
                مشاهده همه <FaEye className="inline h-4 w-4 mr-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-3 font-semibold text-gray-600 text-sm">
                      شماره
                    </th>
                    <th className="text-right p-3 font-semibold text-gray-600 text-sm">
                      مشتری
                    </th>
                    <th className="text-right p-3 font-semibold text-gray-600 text-sm">
                      مبلغ
                    </th>
                    <th className="text-right p-3 font-semibold text-gray-600 text-sm">
                      وضعیت
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.slice(0, 4).map((order) => {
                    const status = getStatusBadge(order.status);
                    const StatusIcon = status.icon;
                    return (
                      <tr key={order.id} className="border-b hover:bg-gray-50">
                        <td className="p-3 font-mono text-xs">{order.id}</td>
                        <td className="p-3 text-sm">{order.customer}</td>
                        <td className="p-3 font-semibold text-sm">
                          {order.amount}
                        </td>
                        <td className="p-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${status.className}`}
                          >
                            <StatusIcon className="h-3 w-3" />
                            {status.text}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle>فعالیت‌های اخیر</CardTitle>
            <p className="text-sm text-gray-500">آخرین تغییرات در فروشگاه</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      activity.type === "product"
                        ? "bg-blue-100"
                        : activity.type === "order"
                          ? "bg-green-100"
                          : "bg-purple-100"
                    }`}
                  >
                    {activity.type === "product" && (
                      <FaBox className="h-4 w-4 text-blue-600" />
                    )}
                    {activity.type === "order" && (
                      <FaShoppingBag className="h-4 w-4 text-green-600" />
                    )}
                    {activity.type === "user" && (
                      <FaUsers className="h-4 w-4 text-purple-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      توسط {activity.user} • {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats Footer */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 text-center shadow-sm">
          <FaStar className="h-5 w-5 text-yellow-500 mx-auto mb-2" />
          <p className="text-2xl font-bold">4.8</p>
          <p className="text-xs text-gray-500">میانگین امتیاز</p>
        </div>
        <div className="bg-white rounded-lg p-4 text-center shadow-sm">
          <FaShoppingCart className="h-5 w-5 text-green-500 mx-auto mb-2" />
          <p className="text-2xl font-bold">1,234</p>
          <p className="text-xs text-gray-500">کل سفارشات</p>
        </div>
        <div className="bg-white rounded-lg p-4 text-center shadow-sm">
          <FaUsers className="h-5 w-5 text-purple-500 mx-auto mb-2" />
          <p className="text-2xl font-bold">89%</p>
          <p className="text-xs text-gray-500">رضایت مشتریان</p>
        </div>
        <div className="bg-white rounded-lg p-4 text-center shadow-sm">
          <FaDollarSign className="h-5 w-5 text-yellow-500 mx-auto mb-2" />
          <p className="text-2xl font-bold">$45K</p>
          <p className="text-xs text-gray-500">فروش ماه جاری</p>
        </div>
      </div>
    </div>
  );
}
