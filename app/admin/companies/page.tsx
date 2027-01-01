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
  FaTrash,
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
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  useCompanies,
  useCreateCompany,
  useDeleteCompany,
  useUpdateCompany,
} from "@/hooks/useCompanies";
import {
  companyService,
  extractCompanies,
  extractCompany,
} from "@/services/companyService";
import { fileStore, getFileUrl } from "@/services/fileStoreService";
import { companySchema } from "./schema";
import type { Company, CompanyFormValues } from "./types";

const faNumber = new Intl.NumberFormat("fa-IR").format;

const emptyForm: CompanyFormValues = {
  name: "",
  imageUrl: "",
  imageFileId: null,
};

function readCompanyImage(image: unknown) {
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

function companyToFormValues(company: Company): CompanyFormValues {
  const image = readCompanyImage(company.image);

  return {
    name: company.name ?? "",
    imageUrl: image.url,
    imageFileId: image.fileId,
  };
}

export default function AdminCompaniesPage() {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Company | null>(null);
  const [form, setForm] = useState<CompanyFormValues>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);

  const { data, isLoading, error, refetch } = useCompanies();
  const createCompany = useCreateCompany();
  const updateCompany = useUpdateCompany();
  const deleteCompany = useDeleteCompany();

  const companies = useMemo(() => extractCompanies(data), [data]);

  const filteredCompanies = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return companies;

    return companies.filter((company) =>
      (company.name ?? "").toLowerCase().includes(query),
    );
  }, [companies, search]);

  const itemsPerPage = 10;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredCompanies.length / itemsPerPage),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const currentCompanies = filteredCompanies.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const saving = createCompany.isPending || updateCompany.isPending;

  const resetForm = () => {
    setForm(emptyForm);
    setErrors({});
    setEditing(null);
    setShowForm(false);
    setUploading(false);
    setLoadingEdit(false);
  };

  const setField = <K extends keyof CompanyFormValues>(
    field: K,
    value: CompanyFormValues[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const startEdit = async (company: Company) => {
    setEditing(company);
    setForm(companyToFormValues(company));
    setErrors({});
    setShowForm(true);
    setLoadingEdit(true);

    try {
      const response = await companyService.getCompany(company.id);
      const freshCompany = extractCompany(response);

      if (!freshCompany) {
        throw new Error("اطلاعات شرکت دریافت نشد");
      }

      setForm(companyToFormValues(freshCompany));
    } catch (fetchError) {
      toast.error(
        fetchError instanceof Error
          ? fetchError.message
          : "خطا در دریافت اطلاعات شرکت",
      );
    } finally {
      setLoadingEdit(false);
    }
  };

  const handleUpload = async (file?: File) => {
    if (!file) return;

    setUploading(true);
    try {
      const result: unknown = await fileStore.upload({ file, category: 0 });
      const uploaded = extractUploadedFile(result);

      if (!uploaded.url) {
        throw new Error("آدرس فایل در پاسخ پیدا نشد");
      }

      setForm((current) => ({
        ...current,
        imageUrl: uploaded.url,
        imageFileId: uploaded.fileId,
      }));
      toast.success("تصویر شرکت آپلود شد");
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
    const validation = companySchema.safeParse(form);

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
        await updateCompany.mutateAsync({
          id: editing.id,
          payload: validation.data,
        });
        toast.success("شرکت با موفقیت ویرایش شد");
      } else {
        await createCompany.mutateAsync(validation.data);
        toast.success("شرکت با موفقیت ایجاد شد");
      }
      setCurrentPage(1);
      resetForm();
    } catch (mutationError) {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : editing
            ? "خطا در ویرایش شرکت"
            : "خطا در ایجاد شرکت",
      );
    }
  };

  const handleDelete = async (company: Company) => {
    if (!confirm(`شرکت «${company.name}» حذف شود؟`)) return;

    try {
      await deleteCompany.mutateAsync(company.id);
      toast.success("شرکت حذف شد");
      if (editing?.id === company.id) resetForm();
    } catch (mutationError) {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : "خطا در حذف شرکت",
      );
    }
  };

  const previewUrl = form.imageUrl ? getFileUrl(form.imageUrl) : "";

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold">شرکت‌ها</h1>
          <p className="mt-1 text-gray-500">مدیریت شرکت‌های فروشگاه</p>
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
          شرکت جدید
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
              placeholder="جست‌وجو براساس نام شرکت..."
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
                  در حال دریافت شرکت‌ها...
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
                  <TableHead className="text-right">نام شرکت</TableHead>
                  <TableHead className="text-right">شناسه</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCompanies.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-32 text-center text-gray-500"
                    >
                      {search
                        ? "شرکتی مطابق جست‌وجو پیدا نشد"
                        : "هنوز شرکتی ثبت نشده است"}
                    </TableCell>
                  </TableRow>
                ) : (
                  currentCompanies.map((company, index) => {
                    const imageUrl = getFileUrl(company.image);

                    return (
                      <TableRow key={company.id}>
                        <TableCell>
                          {faNumber(startIndex + index + 1)}
                        </TableCell>
                        <TableCell>
                          <div className="relative flex size-11 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                            {imageUrl ? (
                              <Image
                                src={imageUrl}
                                alt={company.name}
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
                          {company.name}
                        </TableCell>
                        <TableCell
                          dir="ltr"
                          className="text-right text-gray-500"
                        >
                          {faNumber(company.id)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => void startEdit(company)}
                            >
                              <FaEdit />
                              ویرایش
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              disabled={deleteCompany.isPending}
                              onClick={() => handleDelete(company)}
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
              Math.min(startIndex + itemsPerPage, filteredCompanies.length),
            )}{" "}
            از {faNumber(filteredCompanies.length)} شرکت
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
                  {editing ? "ویرایش شرکت" : "ایجاد شرکت جدید"}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-gray-500">
                  نام و تصویر شرکت را وارد کنید.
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

            <form onSubmit={handleSubmit} className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="company-name">نام شرکت</Label>
                <Input
                  id="company-name"
                  value={form.name}
                  onChange={(event) => setField("name", event.target.value)}
                  placeholder="مثلاً شرکت نمونه"
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && (
                  <p className="text-xs text-red-600">{errors.name}</p>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="company-image">تصویر شرکت</Label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border bg-gray-100">
                    {previewUrl ? (
                      <Image
                        src={previewUrl}
                        alt="پیش‌نمایش تصویر شرکت"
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
                      id="company-image"
                      dir="ltr"
                      value={form.imageUrl}
                      onChange={(event) => {
                        setField("imageUrl", event.target.value);
                        setField("imageFileId", null);
                      }}
                      placeholder="https://example.com/company.jpg"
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
                  disabled={saving || uploading || loadingEdit}
                  onClick={resetForm}
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  disabled={saving || uploading || loadingEdit}
                >
                  {saving
                    ? "در حال ذخیره..."
                    : loadingEdit
                      ? "در حال دریافت اطلاعات..."
                      : editing
                        ? "ذخیره تغییرات"
                        : "ثبت شرکت"}
                </Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
