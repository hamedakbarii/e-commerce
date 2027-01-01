"use client";

import { FormEvent, useMemo, useState } from "react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { toast } from "@/lib/toast";
import {
  FaEdit,
  FaPlus,
  FaSearch,
  FaTag,
  FaTimes,
  FaUpload,
} from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
} from "@/hooks/useCategories";
import {
  categoryService,
  extractCategories,
  extractCategory,
} from "@/services/categoryService";
import { fileStore, getFileUrl } from "@/services/fileStoreService";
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
import type { Category, CreateCategoryPayload } from "./types";

const faNumber = new Intl.NumberFormat("fa-IR").format;

const emptyForm: CreateCategoryPayload = {
  parentId: 0,
  title: "",
  image: "",
  imageFileId: null,
  urlName: "",
  icon: "",
};

function readCategoryImage(image: unknown) {
  if (typeof image === "string") {
    return { url: image, fileId: null as number | null };
  }

  if (image && typeof image === "object") {
    const reference = image as { url?: unknown; fileId?: unknown };

    return {
      url: typeof reference.url === "string" ? reference.url : "",
      fileId:
        reference.fileId !== null &&
        reference.fileId !== undefined &&
        Number.isFinite(Number(reference.fileId)) &&
        Number(reference.fileId) > 0
          ? Number(reference.fileId)
          : null,
    };
  }

  return { url: "", fileId: null as number | null };
}

function extractUploadedFile(result: unknown) {
  const root = (result ?? {}) as Record<string, unknown>;
  const data = (root.data ?? root) as Record<string, unknown>;
  const file = (data.file ?? data) as Record<string, unknown>;
  const rawUrl = file.url ?? file.filePath ?? file.path;
  const rawId = file.fileId ?? file.id;

  return {
    url: typeof rawUrl === "string" ? rawUrl : "",
    fileId:
      rawId !== null && rawId !== undefined && Number.isFinite(Number(rawId))
        ? Number(rawId)
        : null,
  };
}

function categoryToFormValues(category: Category): CreateCategoryPayload {
  const image = readCategoryImage(category.image);

  return {
    parentId: category.parentId ?? 0,
    title: category.title ?? "",
    image: image.url,
    imageFileId: image.fileId,
    urlName: category.urlName ?? "",
    icon: category.icon ?? "",
  };
}

export default function AdminCategories() {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CreateCategoryPayload>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const { data, isLoading, error, refetch } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();

  const categories = useMemo(() => extractCategories(data), [data]);
  const categoryTitles = useMemo(
    () => new Map(categories.map((category) => [category.id, category.title])),
    [categories],
  );
  const parentOptions = useMemo(() => {
    if (!editing) return categories;

    const childrenByParent = new Map<number, number[]>();
    for (const category of categories) {
      if (!category.parentId) continue;
      const children = childrenByParent.get(category.parentId) ?? [];
      children.push(category.id);
      childrenByParent.set(category.parentId, children);
    }

    const excluded = new Set<number>();
    const stack = [editing.id];
    while (stack.length > 0) {
      const id = stack.pop()!;
      if (excluded.has(id)) continue;
      excluded.add(id);
      stack.push(...(childrenByParent.get(id) ?? []));
    }

    return categories.filter((category) => !excluded.has(category.id));
  }, [categories, editing]);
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

  const saving = createCategory.isPending || updateCategory.isPending;

  const resetForm = () => {
    setForm(emptyForm);
    setErrors({});
    setEditing(null);
    setShowForm(false);
    setLoadingEdit(false);
  };

  const startEdit = async (category: Category) => {
    setEditing(category);
    setForm(categoryToFormValues(category));
    setErrors({});
    setShowForm(true);
    setLoadingEdit(true);

    try {
      const response = await categoryService.getCategory(category.id);
      const freshCategory = extractCategory(response);

      if (!freshCategory) {
        throw new Error("اطلاعات دسته‌بندی دریافت نشد");
      }

      setForm(categoryToFormValues(freshCategory));
    } catch (fetchError) {
      toast.error(
        fetchError instanceof Error
          ? fetchError.message
          : "خطا در دریافت اطلاعات دسته‌بندی",
      );
    } finally {
      setLoadingEdit(false);
    }
  };

  const handleUploadImage = async (file?: File) => {
    if (!file) return;

    setUploading(true);
    try {
      const result: unknown = await fileStore.upload({ file, category: 3 });
      const uploaded = extractUploadedFile(result);

      if (!uploaded.url) {
        throw new Error("آدرس فایل در پاسخ پیدا نشد");
      }

      setForm((current) => ({
        ...current,
        image: uploaded.url,
        imageFileId: uploaded.fileId,
      }));
      toast.success("تصویر دسته‌بندی آپلود شد");
    } catch (uploadError) {
      toast.error(
        uploadError instanceof Error
          ? uploadError.message
          : "خطا در آپلود تصویر",
      );
    } finally {
      setUploading(false);
    }
  };

  const setField = <K extends keyof CreateCategoryPayload>(
    field: K,
    value: CreateCategoryPayload[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const previewUrl = form.image ? getFileUrl(form.image) : "";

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
      if (editing) {
        await updateCategory.mutateAsync({
          id: editing.id,
          payload: validation.data,
        });
        toast.success("دسته‌بندی با موفقیت ویرایش شد");
      } else {
        await createCategory.mutateAsync(validation.data);
        toast.success("دسته‌بندی با موفقیت ایجاد شد");
      }
      setCurrentPage(1);
      resetForm();
    } catch (mutationError) {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : editing
            ? "خطا در ویرایش دسته‌بندی"
            : "خطا در ایجاد دسته‌بندی",
      );
    }
  };

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold">دسته‌بندی‌ها</h1>
          <p className="mt-1 text-gray-500">مدیریت دسته‌بندی‌های فروشگاه</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setForm(emptyForm);
            setErrors({});
            setShowForm(true);
          }}
        >
          <FaPlus />
          دسته‌بندی جدید
        </Button>
      </div>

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
            <div className="flex h-48 items-center justify-center">
              <div className="text-center">
                <div className="inline-block size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="mt-2 text-gray-500">
                  در حال دریافت دسته‌بندی‌ها...
                </p>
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
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCategories.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-32 text-center text-gray-500"
                    >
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
                        {(() => {
                          const imageUrl = getFileUrl(
                            readCategoryImage(category.image).url,
                          );

                          return (
                            <div
                              className="flex size-11 items-center justify-center rounded-lg bg-gray-100 bg-cover bg-center"
                              style={
                                imageUrl
                                  ? { backgroundImage: `url(${imageUrl})` }
                                  : undefined
                              }
                            >
                              {!imageUrl && (
                                <FaTag className="text-gray-400" />
                              )}
                            </div>
                          );
                        })()}
                      </TableCell>
                      <TableCell className="font-medium">
                        {category.title}
                      </TableCell>
                      <TableCell className="text-gray-500">
                        {category.parentId === 0
                          ? "دسته‌بندی اصلی"
                          : (categoryTitles.get(category.parentId) ??
                            `شناسه ${category.parentId}`)}
                      </TableCell>
                      <TableCell dir="ltr" className="text-right text-gray-500">
                        {category.urlName}
                      </TableCell>
                      <TableCell dir="ltr" className="text-right text-gray-500">
                        {category.icon || "—"}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void startEdit(category)}
                        >
                          <FaEdit />
                          ویرایش
                        </Button>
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

      <Dialog.Root
        open={showForm}
        onOpenChange={(open) => {
          if (!open) {
            if (saving || uploading) return;
            resetForm();
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm" />
          <Dialog.Content
            dir="rtl"
            className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl outline-none"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="text-xl font-bold text-gray-900">
                  {editing ? "ویرایش دسته‌بندی" : "ایجاد دسته‌بندی جدید"}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-gray-500">
                  اطلاعات دسته‌بندی را وارد کنید. برای دسته‌بندی اصلی، والد را
                  خالی بگذارید.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="بستن"
                  disabled={saving || uploading || loadingEdit}
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                >
                  <FaTimes className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            {loadingEdit ? (
              <div className="flex h-48 flex-col items-center justify-center gap-2 text-gray-500">
                <div className="inline-block size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-sm">در حال دریافت اطلاعات دسته‌بندی...</p>
              </div>
            ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-5 grid gap-5 md:grid-cols-2"
            >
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
                  {parentOptions.map((category) => (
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
                <Label htmlFor="category-image">تصویر دسته‌بندی</Label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border bg-gray-100">
                    {previewUrl ? (
                      <Image
                        src={previewUrl}
                        alt="پیش‌نمایش تصویر دسته‌بندی"
                        fill
                        unoptimized
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex size-full items-center justify-center text-xs text-gray-400">
                        بدون تصویر
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <Input
                      id="category-image"
                      dir="ltr"
                      value={form.image}
                      onChange={(event) => {
                        setField("image", event.target.value);
                        setField("imageFileId", null);
                      }}
                      placeholder="https://example.com/category.jpg"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50">
                      <FaUpload className="h-4 w-4" />
                      {uploading ? "در حال آپلود..." : "آپلود تصویر"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploading}
                        onChange={(event) => {
                          void handleUploadImage(event.target.files?.[0]);
                          event.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 md:col-span-2">
                <Button type="button" variant="outline" onClick={resetForm}>
                  انصراف
                </Button>
                <Button type="submit" disabled={saving || uploading}>
                  {saving
                    ? "در حال ذخیره..."
                    : editing
                      ? "ذخیره تغییرات"
                      : "ثبت دسته‌بندی"}
                </Button>
              </div>
            </form>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
