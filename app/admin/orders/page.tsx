"use client";

import { useState } from "react";
import { FaEye, FaSearch } from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminOrders() {
  const [filter, setFilter] = useState("all");

  const orders = [
    {
      id: "ORD-001",
      customer: "احمد رضایی",
      amount: 89.99,
      status: "delivered",
      date: "۱۴۰۳/۰۳/۲۱",
    },
    {
      id: "ORD-002",
      customer: "سارا محمدی",
      amount: 45.5,
      status: "processing",
      date: "۱۴۰۳/۰۳/۲۱",
    },
    {
      id: "ORD-003",
      customer: "علی کریمی",
      amount: 199.99,
      status: "pending",
      date: "۱۴۰۳/۰۳/۲۰",
    },
  ];

  const getStatusClass = (status: string) => {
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

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">سفارشات</h1>
        <p className="text-gray-500 mt-1">مدیریت سفارشات مشتریان</p>
      </div>

      {/* فیلترها */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {["all", "pending", "processing", "delivered"].map((status) => (
          <Button
            key={status}
            variant={filter === status ? "default" : "outline"}
            onClick={() => setFilter(status)}
            size="sm"
          >
            {status === "all" && "همه"}
            {status === "pending" && "در انتظار"}
            {status === "processing" && "در حال پردازش"}
            {status === "delivered" && "تحویل شده"}
          </Button>
        ))}
      </div>

      {/* جستجو */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="relative">
            <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input placeholder="جستجوی سفارش..." className="pr-10" />
          </div>
        </CardContent>
      </Card>

      {/* جدول سفارشات */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-right p-4">شماره سفارش</th>
                  <th className="text-right p-4">مشتری</th>
                  <th className="text-right p-4">تاریخ</th>
                  <th className="text-right p-4">مبلغ</th>
                  <th className="text-right p-4">وضعیت</th>
                  <th className="text-right p-4">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b hover:bg-gray-50">
                    <td className="p-4 font-mono text-sm">{order.id}</td>
                    <td className="p-4">{order.customer}</td>
                    <td className="p-4">{order.date}</td>
                    <td className="p-4">${order.amount}</td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${getStatusClass(order.status)}`}
                      >
                        {getStatusText(order.status)}
                      </span>
                    </td>
                    <td className="p-4">
                      <Button variant="outline" size="sm">
                        <FaEye className="h-4 w-4 ml-1" />
                        مشاهده
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
