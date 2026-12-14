"use client";

import { FormEvent, useMemo, useState } from "react";
import { toast } from "@/lib/toast";
import { FaPlus, FaSearch, FaTag, FaTimes } from "@/components/Icons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCategories, useCreateCategory } from "@/hooks/useCategories";
import { extractCategories } from "@/services/categoryService";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { categorySchema } from "./schema";
import type { CreateCategoryPayload } from "./types";

const faNumber = new Intl.NumberFormat("fa-IR").format;

const emptyForm: CreateCategoryPayload = {
  parentId: 0,
  title: "",
  image: "",
  urlName: "",
  icon: "",
};

export default function AdminCategories() {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateCategoryPayload>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { data, isLoading, error, refetch } = useCategories();
  const createCategory = useCreateCategory();

  const categories = useMemo(() => extractCategories(data), [data]);
  const categoryTitles = useMemo(
    () => new Map(categories.map((category) => [category.id, category.title])),
    [categories],
  );
  const filteredCategories = categories.filter((category) => {
    const query = search.trim().toLowerCase();
    return (
      !query ||
      category.title.toLowerCase().includes(query) ||
      category.urlName.toLowerCase().includes(query)
    );
  });

  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentCategories = filteredCategories.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const setField = <K extends keyof CreateCategoryPayload>(
    field: K,
    value: CreateCategoryPayload[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = categorySchema.safeParse(form);

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of validation.error.issues) {
        fieldErrors[String(issue.path[0])] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    try {
      await createCategory.mutateAsync(validation.data);
      toast.success("دسته‌بندی با موفقیت ایجاد شد");
      setForm(emptyForm);
      setErrors({});
      setShowForm(false);
    } catch (mutationError) {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : "خطا در ایجاد دسته‌بندی",
      );
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold">دسته‌بندی‌ها</h1>
          <p className="mt-1 text-gray-500">مدیریت دسته‌بندی‌های فروشگاه</p>
        </div>
        <Button onClick={() => setShowForm((current) => !current)}>
          {showForm ? <FaTimes /> : <FaPlus />}
          {showForm ? "بستن فرم" : "دسته‌بندی جدید"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>ایجاد دسته‌بندی جدید</CardTitle>
            <CardDescription>
              اطلاعات دسته‌بندی را وارد کنید. برای دسته‌بندی اصلی، والد را خالی
              بگذارید.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category-title">عنوان</Label>
                <Input
                  id="category-title"
                  value={form.title}
                  onChange={(event) => setField("title", event.target.value)}
                  placeholder="مثلاً کالای دیجیتال"
                  aria-invalid={Boolean(errors.title)}
                />
                {errors.title && (
                  <p className="text-xs text-red-600">{errors.title}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="category-url">نام آدرس</Label>
                <Input
                  id="category-url"
                  dir="ltr"
                  value={form.urlName}
                  onChange={(event) =>
                    setField("urlName", event.target.value.toLowerCase())
                  }
                  placeholder="digital-products"
                  aria-invalid={Boolean(errors.urlName)}
                />
                {errors.urlName && (
                  <p className="text-xs text-red-600">{errors.urlName}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="category-parent">دسته‌بندی والد</Label>
                <select
                  id="category-parent"
                  value={form.parentId}
                  onChange={(event) =>
                    setField("parentId", Number(event.target.value))
                  }
                  className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value={0}>بدون والد (دسته‌بندی اصلی)</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category-icon">آیکن</Label>
                <Input
                  id="category-icon"
                  dir="ltr"
                  value={form.icon}
                  onChange={(event) => setField("icon", event.target.value)}
                  placeholder="مثلاً fa-laptop"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="category-image">آدرس تصویر</Label>
                <Input
                  id="category-image"
                  dir="ltr"
                  value={form.image}
                  onChange={(event) => setField("image", event.target.value)}
                  placeholder="https://example.com/category.jpg"
                />
              </div>

              <div className="flex justify-end gap-2 md:col-span-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setForm(emptyForm);
                    setErrors({});
                    setShowForm(false);
                  }}
                >
                  انصراف
                </Button>
                <Button type="submit" disabled={createCategory.isPending}>
                  {createCategory.isPending ? "در حال ثبت..." : "ثبت دسته‌بندی"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent>
          <div className="relative">
            <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="جست‌وجو براساس عنوان یا نام آدرس..."
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex h-56 items-center justify-center">
              <div className="text-center">
                <div className="inline-block size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="mt-2 text-gray-500">در حال دریافت دسته‌بندی‌ها...</p>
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
                  <TableHead className="text-right">والد</TableHead>
                  <TableHead className="text-right">نام آدرس</TableHead>
                  <TableHead className="text-right">آیکن</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center text-gray-500">
                      {search
                        ? "دسته‌بندی مطابق جست‌وجو پیدا نشد"
                        : "هنوز دسته‌بندی‌ای ثبت نشده است"}
                    </TableCell>
                  </TableRow>
                ) : (
                  currentCategories.map((category, index) => (
                    <TableRow key={category.id}>
                      <TableCell>{faNumber(startIndex + index + 1)}</TableCell>
                      <TableCell>
                        <div
                          className="flex size-11 items-center justify-center rounded-lg bg-gray-100 bg-cover bg-center"
                          style={
                            category.image
                              ? { backgroundImage: `url(${category.image})` }
                              : undefined
                          }
                        >
                          {!category.image && <FaTag className="text-gray-400" />}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{category.title}</TableCell>
                      <TableCell className="text-gray-500">
                        {category.parentId === 0
                          ? "دسته‌بندی اصلی"
                          : categoryTitles.get(category.parentId) ??
                            `شناسه ${category.parentId}`}
                      </TableCell>
                      <TableCell dir="ltr" className="text-right text-gray-500">
                        {category.urlName}
                      </TableCell>
                      <TableCell dir="ltr" className="text-right text-gray-500">
                        {category.icon || "—"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="whitespace-nowrap text-sm text-gray-500">
            نمایش {faNumber(startIndex + 1)} تا{" "}
            {faNumber(
              Math.min(startIndex + itemsPerPage, filteredCategories.length),
            )}{" "}
            از {faNumber(filteredCategories.length)} دسته بندی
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
                        {faNumber(page)}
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

      {!isLoading && !error && (
        <Card>
          <CardContent className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FaTag />
            </div>
            <div>
              <p className="text-xl font-bold">{categories.length}</p>
              <p className="text-xs text-gray-500">کل دسته‌بندی‌ها</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
