"use client";

import { useState } from "react";
import Link from "next/link";
import { FaPlus, FaEdit, FaTrash, FaSearch } from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminProducts() {
  const [search, setSearch] = useState("");

  const products = [
    {
      id: 1,
      name: "هدفون بی سیم",
      price: 99.99,
      stock: 45,
      category: "الکترونیک",
      status: "active",
    },
    {
      id: 2,
      name: "کیف لپ تاپ",
      price: 29.99,
      stock: 120,
      category: "مد",
      status: "active",
    },
    {
      id: 3,
      name: "ساعت هوشمند",
      price: 199.99,
      stock: 18,
      category: "الکترونیک",
      status: "inactive",
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">محصولات</h1>
          <p className="text-gray-500 mt-1">مدیریت محصولات فروشگاه</p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <FaPlus className="ml-2 h-4 w-4" />
            محصول جدید
          </Link>
        </Button>
      </div>

      {/* Search & Filter */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="relative">
            <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="جستجوی محصول..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-right p-4">نام محصول</th>
                  <th className="text-right p-4">دسته‌بندی</th>
                  <th className="text-right p-4">قیمت</th>
                  <th className="text-right p-4">موجودی</th>
                  <th className="text-right p-4">وضعیت</th>
                  <th className="text-right p-4">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b hover:bg-gray-50">
                    <td className="p-4 font-medium">{product.name}</td>
                    <td className="p-4 text-gray-600">{product.category}</td>
                    <td className="p-4">${product.price}</td>
                    <td className="p-4">
                      <span
                        className={
                          product.stock < 20 ? "text-red-500" : "text-green-600"
                        }
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          product.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {product.status === "active" ? "فعال" : "غیرفعال"}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/admin/products/${product.id}`}>
                            <FaEdit className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button variant="destructive" size="sm">
                          <FaTrash className="h-4 w-4" />
                        </Button>
                      </div>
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
