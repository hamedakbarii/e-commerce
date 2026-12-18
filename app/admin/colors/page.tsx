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
  useColors,
  useCreateColor,
  useDeleteColor,
  useToggleColor,
  useUpdateColor,
} from "@/hooks/useColors";
import { extractColors } from "@/services/colorService";
import { colorSchema } from "./schema";
import type { Color, ColorFormValues } from "./types";

const faNumber = new Intl.NumberFormat("fa-IR").format;

const emptyForm: ColorFormValues = {
  colorName: "",
  colorCode: "#000000",
};

const validHexPattern = /^#[0-9a-fA-F]{6}$/;

function colorToFormValues(color: Color): ColorFormValues {
  return {
    colorName: color.colorName ?? "",
    colorCode: color.colorCode ?? "#000000",
  };
}

export default function AdminColorsPage() {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Color | null>(null);
  const [form, setForm] = useState<ColorFormValues>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data, isLoading, error, refetch } = useColors();
  const createColor = useCreateColor();
  const updateColor = useUpdateColor();
  const deleteColor = useDeleteColor();
  const toggleColor = useToggleColor();

  const colors = useMemo(() => extractColors(data), [data]);

  const filteredColors = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return colors;

    return colors.filter(
      (color) =>
        color.colorName.toLowerCase().includes(query) ||
        color.colorCode.toLowerCase().includes(query),
    );
  }, [colors, search]);

  const itemsPerPage = 10;
  const totalPages = Math.max(1, Math.ceil(filteredColors.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const currentColors = filteredColors.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const saving = createColor.isPending || updateColor.isPending;

  const resetForm = () => {
    setForm(emptyForm);
    setErrors({});
    setEditing(null);
    setShowForm(false);
  };

  const setField = <K extends keyof ColorFormValues>(
    field: K,
    value: ColorFormValues[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const startEdit = (color: Color) => {
    setEditing(color);
    setForm(colorToFormValues(color));
    setErrors({});
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = colorSchema.safeParse(form);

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
        await updateColor.mutateAsync({
          id: editing.id,
          payload: validation.data,
        });
        toast.success("رنگ با موفقیت ویرایش شد");
      } else {
        await createColor.mutateAsync(validation.data);
        toast.success("رنگ با موفقیت ایجاد شد");
      }
      setCurrentPage(1);
      resetForm();
    } catch (mutationError) {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : editing
            ? "خطا در ویرایش رنگ"
            : "خطا در ایجاد رنگ",
      );
    }
  };

  const handleDelete = async (color: Color) => {
    if (!confirm(`رنگ «${color.colorName}» حذف شود؟`)) return;

    try {
      await deleteColor.mutateAsync(color.id);
      toast.success("رنگ حذف شد");
      if (editing?.id === color.id) resetForm();
    } catch (mutationError) {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : "خطا در حذف رنگ",
      );
    }
  };

  const handleToggle = async (color: Color) => {
    try {
      await toggleColor.mutateAsync(color.id);
      toast.success(
        color.status === false ? "رنگ فعال شد" : "رنگ غیرفعال شد",
      );
    } catch (mutationError) {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : "خطا در تغییر وضعیت رنگ",
      );
    }
  };

  const pickerValue = validHexPattern.test(form.colorCode)
    ? form.colorCode
    : "#000000";
  const swatchValue = validHexPattern.test(form.colorCode)
    ? form.colorCode
    : /^#[0-9a-fA-F]{3}$/.test(form.colorCode)
      ? form.colorCode
      : "#000000";

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold">رنگ‌ها</h1>
          <p className="mt-1 text-gray-500">مدیریت رنگ‌های محصولات فروشگاه</p>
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
          {showForm && !editing ? "بستن فرم" : "رنگ جدید"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editing ? "ویرایش رنگ" : "ایجاد رنگ جدید"}
            </CardTitle>
            <CardDescription>
              نام رنگ و کد HEX آن را وارد کنید؛ یا از انتخابگر رنگ استفاده کنید.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="color-name">نام رنگ</Label>
                <Input
                  id="color-name"
                  value={form.colorName}
                  onChange={(event) => setField("colorName", event.target.value)}
                  placeholder="مثلاً قرمز"
                  aria-invalid={Boolean(errors.colorName)}
                />
                {errors.colorName && (
                  <p className="text-xs text-red-600">{errors.colorName}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="color-code">کد رنگ</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="انتخاب کد رنگ"
                    value={pickerValue}
                    onChange={(event) =>
                      setField("colorCode", event.target.value.toUpperCase())
                    }
                    className="h-8 w-12 shrink-0 cursor-pointer rounded-lg border border-input bg-transparent p-0.5"
                  />
                  <Input
                    id="color-code"
                    dir="ltr"
                    value={form.colorCode}
                    onChange={(event) =>
                      setField("colorCode", event.target.value.toUpperCase())
                    }
                    placeholder="#FF0000"
                    aria-invalid={Boolean(errors.colorCode)}
                  />
                </div>
                {errors.colorCode && (
                  <p className="text-xs text-red-600">{errors.colorCode}</p>
                )}
              </div>

              <div className="flex items-center gap-3 md:col-span-2">
                <span className="text-sm text-gray-500">پیش‌نمایش:</span>
                <span
                  className="size-9 rounded-full border shadow-inner"
                  style={{ backgroundColor: swatchValue }}
                />
                <span dir="ltr" className="text-sm font-medium text-gray-700">
                  {form.colorCode || "—"}
                </span>
              </div>

              <div className="flex justify-end gap-2 md:col-span-2">
                <Button type="button" variant="outline" onClick={resetForm}>
                  انصراف
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving
                    ? "در حال ذخیره..."
                    : editing
                      ? "ذخیره تغییرات"
                      : "ثبت رنگ"}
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
              placeholder="جست‌وجو براساس نام یا کد رنگ..."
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
                <p className="mt-2 text-gray-500">در حال دریافت رنگ‌ها...</p>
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
                  <TableHead className="text-right">رنگ</TableHead>
                  <TableHead className="text-right">نام رنگ</TableHead>
                  <TableHead className="text-right">کد رنگ</TableHead>
                  <TableHead className="text-right">وضعیت</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredColors.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-32 text-center text-gray-500"
                    >
                      {search
                        ? "رنگی مطابق جست‌وجو پیدا نشد"
                        : "هنوز رنگی ثبت نشده است"}
                    </TableCell>
                  </TableRow>
                ) : (
                  currentColors.map((color, index) => {
                    const isActive = color.status !== false;
                    const code = /^#[0-9a-fA-F]{3,6}$/.test(color.colorCode)
                      ? color.colorCode
                      : "#000000";

                    return (
                      <TableRow key={color.id}>
                        <TableCell>{faNumber(startIndex + index + 1)}</TableCell>
                        <TableCell>
                          <span
                            className="block size-8 rounded-full border shadow-inner"
                            style={{ backgroundColor: code }}
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          {color.colorName}
                        </TableCell>
                        <TableCell dir="ltr" className="text-right text-gray-500">
                          {color.colorCode}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={isActive}
                              disabled={toggleColor.isPending}
                              onCheckedChange={() => handleToggle(color)}
                              aria-label={`تغییر وضعیت ${color.colorName}`}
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
                              onClick={() => startEdit(color)}
                            >
                              <FaEdit />
                              ویرایش
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              disabled={deleteColor.isPending}
                              onClick={() => handleDelete(color)}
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
              Math.min(startIndex + itemsPerPage, filteredColors.length),
            )}{" "}
            از {faNumber(filteredColors.length)} رنگ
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
