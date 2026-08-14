"use client";

import { useState } from "react";
import Link from "next/link";
// import Image from "next/image";
import { FaPlus, FaEdit, FaTrash, FaSearch, FaEye } from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useProducts } from "@/hooks/useProducts";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface IProduct {
  id: number;
  title: string;
  code: string;
  price: number;
  shortDescription: string;
  description: string;
  image: string;
  viewCount: number;
  sellCount: number;
  status: boolean;
}

export default function AdminProducts() {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const { data: products, isLoading, error } = useProducts();

  // فیلتر بر اساس جستجو
  const filteredProducts =
    products?.data?.list?.filter((product: IProduct) =>
      product.title.toLowerCase().includes(search.toLowerCase())
    ) || [];

  // صفحه‌بندی
  const itemsPerPage = 5;
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // عملیات حذف
  const handleDelete = (id: number) => {
    if (
      confirm(
        `آیا از حذف محصول "${
          products?.data?.list?.find((p: IProduct) => p.id === id)?.title
        }" مطمئن هستید؟`
      )
    ) {
      console.log("حذف محصول با ID:", id);
      // اینجا API حذف رو صدا بزن
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-2 text-gray-600">در حال بارگذاری محصولات...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center text-red-500">
          <p className="text-xl">خطا در دریافت محصولات</p>
          <p className="text-sm mt-2">{(error as Error).message}</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => window.location.reload()}
          >
            تلاش مجدد
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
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
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="جستجوی محصول بر اساس نام..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">#</TableHead>
                  <TableHead className="text-right">تصویر</TableHead>
                  <TableHead className="text-right">نام محصول</TableHead>
                  <TableHead className="text-right">کد</TableHead>
                  <TableHead className="text-right">قیمت</TableHead>
                  <TableHead className="text-right">تعداد فروش</TableHead>
                  <TableHead className="text-right">بازدید</TableHead>
                  <TableHead className="text-right">وضعیت</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentProducts.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="text-center py-8 text-gray-500"
                    >
                      {search
                        ? "محصولی با این نام یافت نشد"
                        : "هیچ محصولی وجود ندارد"}
                    </TableCell>
                  </TableRow>
                ) : (
                  currentProducts.map((product: IProduct, index: number) => (
                    <TableRow key={product.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium">
                        {startIndex + index + 1}
                      </TableCell>
                      <TableCell>
                        <div className="relative w-12 h-12 rounded-md overflow-hidden bg-gray-100">
                          {/* <Image
                            src={product.image || "/placeholder.png"}
                            alt={product.title}
                            fill
                            className="object-cover"
                          /> */}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        <div>
                          <p className="line-clamp-1">{product.title}</p>
                          <p className="text-xs text-gray-400 line-clamp-1">
                            {product.shortDescription}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {product.code}
                      </TableCell>
                      <TableCell className="font-bold">
                        ${product.price.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className="bg-blue-50 text-blue-700"
                        >
                          {product.sellCount}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className="bg-gray-50 text-gray-700"
                        >
                          {product.viewCount}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            product.status
                              ? "bg-green-100 text-green-700 hover:bg-green-100"
                              : "bg-red-100 text-red-700 hover:bg-red-100"
                          }
                        >
                          {product.status ? "فعال" : "غیرفعال"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="h-8 w-8 p-0"
                          >
                            <Link href={`/admin/products/${product.id}`}>
                              <FaEye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="h-8 w-8 p-0"
                          >
                            <Link href={`/admin/products/edit/${product.id}`}>
                              <FaEdit className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => handleDelete(product.id)}
                          >
                            <FaTrash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            نمایش {startIndex + 1} تا{" "}
            {Math.min(startIndex + itemsPerPage, filteredProducts.length)} از{" "}
            {filteredProducts.length} محصول
          </p>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  className={
                    currentPage === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {[...Array(totalPages)].map((_, i) => {
                const page = i + 1;
                // نمایش صفحات: اول، آخر، و اطراف صفحه فعلی
                if (
                  page === 1 ||
                  page === totalPages ||
                  (page >= currentPage - 1 && page <= currentPage + 1)
                ) {
                  return (
                    <PaginationItem key={page}>
                      <PaginationLink
                        onClick={() => setCurrentPage(page)}
                        isActive={page === currentPage}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  );
                }
                if (page === currentPage - 2 || page === currentPage + 2) {
                  return (
                    <PaginationItem key={page}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  );
                }
                return null;
              })}

              <PaginationItem>
                <PaginationNext
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* Stat Cards Footer */}
      {products?.data?.list && products.data.list.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-primary">
                {products.data.list.length}
              </p>
              <p className="text-sm text-gray-500">کل محصولات</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">
                {products.data.list.filter((p: IProduct) => p.status).length}
              </p>
              <p className="text-sm text-gray-500">محصولات فعال</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-red-600">
                {products.data.list.filter((p: IProduct) => !p.status).length}
              </p>
              <p className="text-sm text-gray-500">محصولات غیرفعال</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-yellow-600">
                {products.data.list.reduce(
                  (sum: number, p: IProduct) => sum + p.sellCount,
                  0
                )}
              </p>
              <p className="text-sm text-gray-500">کل فروش</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
