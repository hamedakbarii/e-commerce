"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "@/lib/toast";
import { FaPlus, FaSearch, FaEdit, FaTrash } from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdminArticles, useDeleteArticle } from "@/hooks/useArticles";
import { getArticleImageUrl } from "@/services/articleService";

export default function AdminArticlesPage() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useAdminArticles({
    Q: query || undefined,
    PageNumber: page,
    PageSize: 20,
  });
  const deleteArticle = useDeleteArticle();

  const articles = data?.list ?? [];
  const pagination = data?.pagination;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setQuery(search.trim());
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`مقاله «${title}» حذف شود؟`)) return;
    try {
      await deleteArticle.mutateAsync(id);
      toast.success("مقاله حذف شد");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا در حذف مقاله");
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold">مقالات</h1>
          <p className="mt-1 text-gray-500">مدیریت مقالات سایت</p>
        </div>
        <Button asChild>
          <Link href="/admin/articles/new">
            <FaPlus />
            مقاله جدید
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent>
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جست‌وجو در عنوان مقاله..."
                className="pr-10"
              />
            </div>
            <Button type="submit" variant="outline">
              جست‌وجو
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex h-56 items-center justify-center">
              <div className="text-center">
                <div className="inline-block size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="mt-2 text-gray-500">در حال دریافت مقالات...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex h-56 flex-col items-center justify-center gap-3 text-center">
              <p className="text-red-600">{(error as Error).message}</p>
              <Button variant="outline" onClick={() => refetch()}>
                تلاش مجدد
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">#</TableHead>
                  <TableHead className="text-right">تصویر</TableHead>
                  <TableHead className="text-right">عنوان</TableHead>
                  <TableHead className="text-right">اسلاگ</TableHead>
                  <TableHead className="text-right">وضعیت</TableHead>
                  <TableHead className="text-right">تاریخ انتشار</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {articles.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-32 text-center text-gray-500"
                    >
                      مقاله‌ای پیدا نشد
                    </TableCell>
                  </TableRow>
                ) : (
                  articles.map((article, index) => {
                    const imageUrl = getArticleImageUrl(article.image);
                    return (
                      <TableRow key={article.id}>
                        <TableCell>
                          {(pagination?.pageNumber
                            ? (pagination.pageNumber - 1) *
                              (pagination.pageSize || 20)
                            : 0) +
                            index +
                            1}
                        </TableCell>
                        <TableCell>
                          <div
                            className="flex size-11 items-center justify-center overflow-hidden rounded-lg bg-gray-100 bg-cover bg-center"
                            style={
                              imageUrl
                                ? { backgroundImage: `url(${imageUrl})` }
                                : undefined
                            }
                          >
                            {!imageUrl && (
                              <span className="text-xs text-gray-400">—</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {article.title}
                        </TableCell>
                        <TableCell
                          dir="ltr"
                          className="text-right text-gray-500"
                        >
                          {article.slug}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                              article.isPublish
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {article.isPublish ? "منتشر شده" : "پیش‌نویس"}
                          </span>
                        </TableCell>
                        <TableCell className="text-gray-500">
                          {article.publishedAt
                            ? new Date(article.publishedAt).toLocaleDateString(
                                "fa-IR",
                              )
                            : "—"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button asChild variant="outline" size="sm">
                              <Link href={`/admin/articles/${article.id}/edit`}>
                                <FaEdit />
                                ویرایش
                              </Link>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              disabled={deleteArticle.isPending}
                              onClick={() =>
                                handleDelete(article.id, article.title)
                              }
                            >
                              <FaTrash />
                              حذف
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="whitespace-nowrap text-sm text-gray-500">
            صفحه {pagination.pageNumber} از {pagination.totalPages} · {pagination.totalCount} مقاله
          </p>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  className={
                    page <= 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {[...Array(pagination.totalPages)].map((_, i) => {
                const pageNumber = i + 1;

                if (
                  pageNumber === 1 ||
                  pageNumber === pagination.totalPages ||
                  (pageNumber >= page - 1 && pageNumber <= page + 1)
                ) {
                  return (
                    <PaginationItem key={pageNumber}>
                      <PaginationLink
                        onClick={() => setPage(pageNumber)}
                        isActive={pageNumber === page}
                      >
                        {pageNumber}
                      </PaginationLink>
                    </PaginationItem>
                  );
                }
                if (pageNumber === page - 2 || pageNumber === page + 2) {
                  return (
                    <PaginationItem key={pageNumber}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  );
                }
                return null;
              })}

              <PaginationItem>
                <PaginationNext
                  onClick={() =>
                    setPage((p) => Math.min(p + 1, pagination.totalPages))
                  }
                  className={
                    page >= pagination.totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
