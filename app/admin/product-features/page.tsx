"use client";

import { FormEvent, useMemo, useState } from "react";
import { toast } from "@/lib/toast";
import {
  FaEdit,
  FaPlus,
  FaSearch,
  FaTimes,
  FaTrash,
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
  useCreateProductFeature,
  useDeleteProductFeature,
  useProductFeatures,
  useToggleProductFeature,
  useUpdateProductFeature,
} from "@/hooks/useProductFeatures";
import { extractProductFeatures } from "@/services/productFeatureService";
import { productFeatureSchema } from "./schema";
import type { ProductFeature, ProductFeatureFormValues } from "./types";

const faNumber = new Intl.NumberFormat("fa-IR").format;

const emptyForm: ProductFeatureFormValues = {
  title: "",
};

function productFeatureToFormValues(
  feature: ProductFeature,
): ProductFeatureFormValues {
  return {
    title: feature.title ?? "",
  };
}

export default function AdminProductFeaturesPage() {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ProductFeature | null>(null);
  const [form, setForm] = useState<ProductFeatureFormValues>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data, isLoading, error, refetch } = useProductFeatures();
  const createProductFeature = useCreateProductFeature();
  const updateProductFeature = useUpdateProductFeature();
  const deleteProductFeature = useDeleteProductFeature();
  const toggleProductFeature = useToggleProductFeature();

  const productFeatures = useMemo(
    () => extractProductFeatures(data),
    [data],
  );

  const filteredFeatures = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return productFeatures;

    return productFeatures.filter((feature) =>
      feature.title?.toLowerCase().includes(query),
    );
  }, [productFeatures, search]);

  const itemsPerPage = 10;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredFeatures.length / itemsPerPage),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const currentFeatures = filteredFeatures.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const saving = createProductFeature.isPending || updateProductFeature.isPending;

  const resetForm = () => {
    setForm(emptyForm);
    setErrors({});
    setEditing(null);
    setShowForm(false);
  };

  const setField = <K extends keyof ProductFeatureFormValues>(
    field: K,
    value: ProductFeatureFormValues[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const startEdit = (feature: ProductFeature) => {
    setEditing(feature);
    setForm(productFeatureToFormValues(feature));
    setErrors({});
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = productFeatureSchema.safeParse(form);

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
        await updateProductFeature.mutateAsync({
          id: editing.id,
          payload: validation.data,
        });
        toast.success("ویژگی محصول با موفقیت ویرایش شد");
      } else {
        await createProductFeature.mutateAsync(validation.data);
        toast.success("ویژگی محصول با موفقیت ایجاد شد");
      }
      setCurrentPage(1);
      resetForm();
    } catch (mutationError) {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : editing
            ? "خطا در ویرایش ویژگی محصول"
            : "خطا در ایجاد ویژگی محصول",
      );
    }
  };

  const handleDelete = async (feature: ProductFeature) => {
    if (!confirm(`ویژگی «${feature.title}» حذف شود؟`)) return;

    try {
      await deleteProductFeature.mutateAsync(feature.id);
      toast.success("ویژگی محصول حذف شد");
      if (editing?.id === feature.id) resetForm();
    } catch (mutationError) {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : "خطا در حذف ویژگی محصول",
      );
    }
  };

  const handleToggle = async (feature: ProductFeature) => {
    try {
      await toggleProductFeature.mutateAsync(feature.id);
      toast.success(
        feature.status === false
          ? "ویژگی محصول فعال شد"
          : "ویژگی محصول غیرفعال شد",
      );
    } catch (mutationError) {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : "خطا در تغییر وضعیت ویژگی محصول",
      );
    }
  };

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold">ویژگی‌های محصول</h1>
          <p className="mt-1 text-gray-500">
            مدیریت ویژگی‌های محصولات فروشگاه
          </p>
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
          {showForm && !editing ? "بستن فرم" : "ویژگی جدید"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editing ? "ویرایش ویژگی محصول" : "ایجاد ویژگی محصول جدید"}
            </CardTitle>
            <CardDescription>
              عنوان ویژگی محصول را وارد کنید؛ این عنوان در فرم محصولات قابل
              انتخاب خواهد بود.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-5">
              <div className="space-y-2">
                <Label htmlFor="feature-title">عنوان ویژگی</Label>
                <Input
                  id="feature-title"
                  value={form.title}
                  onChange={(event) => setField("title", event.target.value)}
                  placeholder="مثلاً پردازنده"
                  aria-invalid={Boolean(errors.title)}
                />
                {errors.title && (
                  <p className="text-xs text-red-600">{errors.title}</p>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={resetForm}>
                  انصراف
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving
                    ? "در حال ذخیره..."
                    : editing
                      ? "ذخیره تغییرات"
                      : "ثبت ویژگی"}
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
              placeholder="جست‌وجو براساس عنوان ویژگی..."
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
                  در حال دریافت ویژگی‌های محصول...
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
                  <TableHead className="text-right">شناسه</TableHead>
                  <TableHead className="text-right">عنوان ویژگی</TableHead>
                  <TableHead className="text-right">وضعیت</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFeatures.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-32 text-center text-gray-500"
                    >
                      {search
                        ? "ویژگی‌ای مطابق جست‌وجو پیدا نشد"
                        : "هنوز ویژگی محصولی ثبت نشده است"}
                    </TableCell>
                  </TableRow>
                ) : (
                  currentFeatures.map((feature, index) => {
                    const isActive = feature.status !== false;

                    return (
                      <TableRow key={feature.id}>
                        <TableCell>
                          {faNumber(startIndex + index + 1)}
                        </TableCell>
                        <TableCell
                          dir="ltr"
                          className="text-right text-gray-500"
                        >
                          {faNumber(feature.id)}
                        </TableCell>
                        <TableCell className="font-medium">
                          {feature.title}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={isActive}
                              disabled={toggleProductFeature.isPending}
                              onCheckedChange={() => handleToggle(feature)}
                              aria-label={`تغییر وضعیت ${feature.title}`}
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
                              onClick={() => startEdit(feature)}
                            >
                              <FaEdit />
                              ویرایش
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              disabled={deleteProductFeature.isPending}
                              onClick={() => handleDelete(feature)}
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
              Math.min(startIndex + itemsPerPage, filteredFeatures.length),
            )}{" "}
            از {faNumber(filteredFeatures.length)} ویژگی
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
