"use client";

import { FormEvent, useMemo, useState } from "react";
import Image from "next/image";
import { toast } from "@/lib/toast";
import {
  FaEdit,
  FaPlus,
  FaSearch,
  FaTag,
  FaTimes,
  FaTrash,
  FaUpload,
} from "@/components/Icons";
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
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  useBrands,
  useCreateBrand,
  useDeleteBrand,
  useToggleBrand,
  useUpdateBrand,
} from "@/hooks/useBrands";
import { extractBrands } from "@/services/brandService";
import {
  fileStore,
  getFileUrl,
} from "@/services/fileStoreService";
import { brandSchema } from "./schema";
import type { Brand, BrandFormValues } from "./types";

const faNumber = new Intl.NumberFormat("fa-IR").format;

const emptyForm: BrandFormValues = {
  parentId: 0,
  title: "",
  imageUrl: "",
  imageFileId: null,
  urlName: "",
  icon: "",
};

function brandToFormValues(brand: Brand): BrandFormValues {
  const image =
    brand.image && typeof brand.image === "object" ? brand.image : null;

  return {
    parentId: brand.parentId ?? 0,
    title: brand.title ?? "",
    imageUrl:
      typeof brand.image === "string" ? brand.image : (image?.url ?? ""),
    imageFileId:
      typeof image?.fileId === "number" && Number.isFinite(image.fileId)
        ? image.fileId
        : null,
    urlName: brand.urlName ?? "",
    icon: brand.icon ?? "",
  };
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

export default function AdminBrandsPage() {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [form, setForm] = useState<BrandFormValues>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);

  const { data, isLoading, error, refetch } = useBrands();
  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const deleteBrand = useDeleteBrand();
  const toggleBrand = useToggleBrand();

  const brands = useMemo(() => extractBrands(data), [data]);

  const brandTitles = useMemo(
    () => new Map(brands.map((brand) => [brand.id, brand.title])),
    [brands],
  );

  const filteredBrands = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return brands;

    return brands.filter(
      (brand) =>
        brand.title.toLowerCase().includes(query) ||
        brand.urlName.toLowerCase().includes(query),
    );
  }, [brands, search]);

  const itemsPerPage = 10;
  const totalPages = Math.max(1, Math.ceil(filteredBrands.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const currentBrands = filteredBrands.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const parentOptions = useMemo(() => {
    if (!editing) return brands;

    const childrenByParent = new Map<number, number[]>();
    for (const brand of brands) {
      if (!brand.parentId) continue;
      const children = childrenByParent.get(brand.parentId) ?? [];
      children.push(brand.id);
      childrenByParent.set(brand.parentId, children);
    }

    const excluded = new Set<number>();
    const stack = [editing.id];
    while (stack.length > 0) {
      const id = stack.pop()!;
      if (excluded.has(id)) continue;
      excluded.add(id);
      stack.push(...(childrenByParent.get(id) ?? []));
    }

    return brands.filter((brand) => !excluded.has(brand.id));
  }, [brands, editing]);

  const saving = createBrand.isPending || updateBrand.isPending;

  const resetForm = () => {
    setForm(emptyForm);
    setErrors({});
    setEditing(null);
    setShowForm(false);
    setUploading(false);
  };

  const setField = <K extends keyof BrandFormValues>(
    field: K,
    value: BrandFormValues[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const startEdit = (brand: Brand) => {
    setEditing(brand);
    setForm(brandToFormValues(brand));
    setErrors({});
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpload = async (file?: File) => {
    if (!file) return;

    setUploading(true);
    try {
      const result: unknown = await fileStore.upload({ file, category: 4 });
      const uploaded = extractUploadedFile(result);

      if (!uploaded.url) {
        throw new Error("آدرس فایل در پاسخ پیدا نشد");
      }

      setForm((current) => ({
        ...current,
        imageUrl: uploaded.url,
        imageFileId: uploaded.fileId,
      }));
      toast.success("تصویر برند آپلود شد");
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = brandSchema.safeParse(form);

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
        await updateBrand.mutateAsync({
          id: editing.id,
          payload: validation.data,
        });
        toast.success("برند با موفقیت ویرایش شد");
      } else {
        await createBrand.mutateAsync(validation.data);
        toast.success("برند با موفقیت ایجاد شد");
      }
      setCurrentPage(1);
      resetForm();
    } catch (mutationError) {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : editing
            ? "خطا در ویرایش برند"
            : "خطا در ایجاد برند",
      );
    }
  };

  const handleDelete = async (brand: Brand) => {
    if (!confirm(`برند «${brand.title}» حذف شود؟`)) return;

    try {
      await deleteBrand.mutateAsync(brand.id);
      toast.success("برند حذف شد");
      if (editing?.id === brand.id) resetForm();
    } catch (mutationError) {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : "خطا در حذف برند",
      );
    }
  };

  const handleToggle = async (brand: Brand) => {
    try {
      await toggleBrand.mutateAsync(brand.id);
      toast.success(
        brand.status === false
          ? "برند فعال شد"
          : "برند غیرفعال شد",
      );
    } catch (mutationError) {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : "خطا در تغییر وضعیت برند",
      );
    }
  };

  const previewUrl = form.imageUrl ? getFileUrl(form.imageUrl) : "";

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold">برندها</h1>
          <p className="mt-1 text-gray-500">مدیریت برندهای فروشگاه</p>
        </div>
        <Button
          onClick={() => {
            if (showForm && !editing) {
              resetForm();
            } else {
              setEditing(null);
              setForm(emptyForm);
              setErrors({});
              setShowForm((current) => !current);
            }
          }}
        >
          {showForm && !editing ? <FaTimes /> : <FaPlus />}
          {showForm && !editing ? "بستن فرم" : "برند جدید"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editing ? "ویرایش برند" : "ایجاد برند جدید"}
            </CardTitle>
            <CardDescription>
              اطلاعات برند را وارد کنید. برای برند اصلی، والد را بدون والد
              بگذارید.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="brand-title">عنوان</Label>
                <Input
                  id="brand-title"
                  value={form.title}
                  onChange={(event) => setField("title", event.target.value)}
                  placeholder="مثلاً سامسونگ"
                  aria-invalid={Boolean(errors.title)}
                />
                {errors.title && (
                  <p className="text-xs text-red-600">{errors.title}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="brand-url">نام آدرس</Label>
                <Input
                  id="brand-url"
                  dir="ltr"
                  value={form.urlName}
                  onChange={(event) =>
                    setField("urlName", event.target.value.toLowerCase())
                  }
                  placeholder="samsung"
                  aria-invalid={Boolean(errors.urlName)}
                />
                {errors.urlName && (
                  <p className="text-xs text-red-600">{errors.urlName}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="brand-parent">برند والد</Label>
                <select
                  id="brand-parent"
                  value={form.parentId}
                  onChange={(event) =>
                    setField("parentId", Number(event.target.value))
                  }
                  className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value={0}>بدون والد (برند اصلی)</option>
                  {parentOptions.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="brand-icon">آیکن</Label>
                <Input
                  id="brand-icon"
                  dir="ltr"
                  value={form.icon}
                  onChange={(event) => setField("icon", event.target.value)}
                  placeholder="مثلاً fa-mobile"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="brand-image">تصویر برند</Label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border bg-gray-100">
                    {previewUrl ? (
                      <Image
                        src={previewUrl}
                        alt="پیش‌نمایش تصویر برند"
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
                      id="brand-image"
                      dir="ltr"
                      value={form.imageUrl}
                      onChange={(event) => {
                        setField("imageUrl", event.target.value);
                        setField("imageFileId", null);
                      }}
                      placeholder="https://example.com/brand.jpg"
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
                          void handleUpload(event.target.files?.[0]);
                          event.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 md:col-span-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                >
                  انصراف
                </Button>
                <Button type="submit" disabled={saving || uploading}>
                  {saving
                    ? "در حال ذخیره..."
                    : editing
                      ? "ذخیره تغییرات"
                      : "ثبت برند"}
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
            <div className="flex h-48 items-center justify-center">
              <div className="text-center">
                <div className="inline-block size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="mt-2 text-gray-500">
                  در حال دریافت برندها...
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
                  <TableHead className="text-right">وضعیت</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBrands.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="h-32 text-center text-gray-500"
                    >
                      {search
                        ? "برندی مطابق جست‌وجو پیدا نشد"
                        : "هنوز برندی ثبت نشده است"}
                    </TableCell>
                  </TableRow>
                ) : (
                  currentBrands.map((brand, index) => {
                    const imageUrl = getFileUrl(brand.image);
                    const isActive = brand.status !== false;

                    return (
                      <TableRow key={brand.id}>
                        <TableCell>{faNumber(startIndex + index + 1)}</TableCell>
                        <TableCell>
                          <div className="relative flex size-11 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                            {imageUrl ? (
                              <Image
                                src={imageUrl}
                                alt={brand.title}
                                fill
                                unoptimized
                                sizes="44px"
                                className="object-cover"
                              />
                            ) : (
                              <FaTag className="text-gray-400" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {brand.title}
                        </TableCell>
                        <TableCell className="text-gray-500">
                          {!brand.parentId
                            ? "برند اصلی"
                            : (brandTitles.get(brand.parentId) ??
                              `شناسه ${brand.parentId}`)}
                        </TableCell>
                        <TableCell dir="ltr" className="text-right text-gray-500">
                          {brand.urlName}
                        </TableCell>
                        <TableCell dir="ltr" className="text-right text-gray-500">
                          {brand.icon || "—"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={isActive}
                              disabled={toggleBrand.isPending}
                              onCheckedChange={() => handleToggle(brand)}
                              aria-label={`تغییر وضعیت ${brand.title}`}
                              className="data-checked:bg-green-500 data-unchecked:bg-gray-300"
                            />
                            <span
                              className={`text-xs ${
                                isActive ? "text-green-600" : "text-gray-400"
                              }`}
                            >
                              {isActive ? "فعال" : "غیرفعال"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => startEdit(brand)}
                            >
                              <FaEdit />
                              ویرایش
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              disabled={deleteBrand.isPending}
                              onClick={() => handleDelete(brand)}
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

      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="whitespace-nowrap text-sm text-gray-500">
            نمایش {faNumber(startIndex + 1)} تا{" "}
            {faNumber(
              Math.min(startIndex + itemsPerPage, filteredBrands.length),
            )}{" "}
            از {faNumber(filteredBrands.length)} برند
          </p>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  className={
                    safePage === 1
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
                  (page >= safePage - 1 && page <= safePage + 1)
                ) {
                  return (
                    <PaginationItem key={page}>
                      <PaginationLink
                        onClick={() => setCurrentPage(page)}
                        isActive={page === safePage}
                      >
                        {faNumber(page)}
                      </PaginationLink>
                    </PaginationItem>
                  );
                }
                if (page === safePage - 2 || page === safePage + 2) {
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
                    safePage === totalPages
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
