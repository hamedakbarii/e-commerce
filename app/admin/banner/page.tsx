"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@/lib/toast";
import { Upload, X, Loader2, Trash2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  fileStore,
  FileStoreItem,
  getFileUrl,
} from "@/services/fileStoreService";

const uploadSchema = z.object({
  file: z.instanceof(File, {
    message: "لطفاً یک فایل انتخاب کنید",
  }),
  category: z.coerce.number().min(1, "دسته‌بندی را وارد کنید"),
});

type UploadFormInput = z.input<typeof uploadSchema>;
type UploadFormValues = z.output<typeof uploadSchema>;

export default function AdminBanner() {
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [banners, setBanners] = useState<FileStoreItem[]>([]);
  const [loading, setLoading] = useState(false);

  // جلوگیری از درخواست‌های همزمان
  const isFetchingRef = useRef(false);

  // برای مدیریت URL ساخته شده توسط createObjectURL
  const previewUrlRef = useRef<string | null>(null);

  const form = useForm<UploadFormInput, unknown, UploadFormValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      category: 1,
    },
  });

  const selectedFile = form.watch("file");

  const fetchBanners = async () => {
    // اگر درخواست قبلی هنوز در حال اجراست
    if (isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;
    setLoading(true);

    try {
      const res = await fileStore.getFiles();

      setBanners(res?.data?.list || []);
    } catch (error) {
      console.error("fetchBanners error:", error);
      toast.error("خطا در دریافت بنرها");
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();

    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  const handleFileChange = (file?: File) => {
    if (!file) {
      return;
    }

    // revoke کردن preview قبلی
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);

    previewUrlRef.current = previewUrl;

    form.setValue("file", file, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setPreview(previewUrl);
  };

  const removeFile = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    form.setValue("file", undefined as unknown as File, {
      shouldValidate: true,
    });

    setPreview(null);
  };

  const onSubmit = async (values: UploadFormValues) => {
    if (isUploading) {
      return;
    }

    // تاپ بار فقط یک بنر مجاز است.
    if (
      values.category === 1 &&
      banners.some((banner) => banner.fileStoreCategory === 1)
    ) {
      toast.error("فقط یک بنر تاپ بار مجاز است؛ ابتدا بنر موجود را حذف کنید");
      return;
    }

    setIsUploading(true);

    try {
      await fileStore.upload({
        file: values.file,
        category: values.category,
      });

      toast.success("آپلود موفق");

      // پاک کردن preview
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }

      setPreview(null);

      // reset فرم
      form.reset({
        category: values.category,
      });

      // دریافت مجدد لیست
      await fetchBanners();
    } catch (error) {
      console.error("upload error:", error);
      toast.error("خطا در آپلود");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (loading) {
      return;
    }

    const confirmed = window.confirm("آیا از حذف این بنر مطمئن هستید؟");

    if (!confirmed) {
      return;
    }

    try {
      await fileStore.deleteFile(id);

      toast.success("بنر حذف شد");

      // حذف مستقیم از state
      setBanners((prev) => prev.filter((banner) => banner.id !== id));
    } catch (error) {
      console.error("delete error:", error);
      toast.error("خطا در حذف بنر");
    }
  };

  const getImageUrl = (path: string) => {
    if (!path) {
      return "/placeholder.jpg";
    }

    return getFileUrl(path);
  };

  const topBarBanners = banners.filter(
    (banner) => banner.fileStoreCategory === 1,
  );

  const selectedCategory = Number(form.watch("category"));
  const topBarFull = selectedCategory === 1 && topBarBanners.length > 0;

  const sliderBanners = banners.filter(
    (banner) => banner.fileStoreCategory === 2,
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">مدیریت بنرها</h1>

          <p className="text-sm text-gray-500">آپلود و مدیریت بنرها</p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={fetchBanners}
          disabled={loading}
        >
          <RefreshCw
            className={`ml-2 h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          بروزرسانی
        </Button>
      </div>

      {/* Banner Lists */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* =========================
            Top Bar
        ========================= */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">تاپ بار</CardTitle>

              <span className="text-xs text-gray-400">
                {topBarBanners.length} بنر
              </span>
            </div>
          </CardHeader>

          <CardContent>
            {topBarBanners.length === 0 ? (
              <div className="flex aspect-3/1 items-center justify-center rounded-lg border-2 border-dashed text-gray-400">
                <p className="text-sm">هیچ بنری موجود نیست</p>
              </div>
            ) : (
              <div className="space-y-3">
                {topBarBanners.map((banner) => (
                  <div
                    key={banner.id}
                    className="group relative aspect-3/1 overflow-hidden rounded-lg border"
                  >
                    <img
                      src={getImageUrl(banner.filePath)}
                      alt="بنر تاپ بار"
                      className="h-full w-full object-cover"
                      onError={(event) => {
                        const img = event.currentTarget;

                        if (img.src.includes("/placeholder.jpg")) {
                          return;
                        }

                        img.src = "/placeholder.jpg";
                      }}
                    />

                    <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition group-hover:opacity-100">
                      <span className="rounded bg-black/50 px-2 py-1 text-xs text-white">
                        {banner.isActive ? "فعال" : "غیرفعال"}
                      </span>

                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(banner.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* =========================
            Slider
        ========================= */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">بنر اسلایدر</CardTitle>

              <span className="text-xs text-gray-400">
                {sliderBanners.length} بنر
              </span>
            </div>
          </CardHeader>

          <CardContent>
            {sliderBanners.length === 0 ? (
              <div className="flex aspect-3/1 items-center justify-center rounded-lg border-2 border-dashed text-gray-400">
                <p className="text-sm">هیچ بنری موجود نیست</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sliderBanners.map((banner) => (
                  <div
                    key={banner.id}
                    className="group relative aspect-3/1 overflow-hidden rounded-lg border"
                  >
                    <img
                      src={getImageUrl(banner.filePath)}
                      alt="بنر اسلایدر"
                      className="h-full w-full object-cover"
                      onError={(event) => {
                        const img = event.currentTarget;

                        if (img.src.includes("/placeholder.jpg")) {
                          return;
                        }

                        img.src = "/placeholder.jpg";
                      }}
                    />

                    <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition group-hover:opacity-100">
                      <span className="rounded bg-black/50 px-2 py-1 text-xs text-white">
                        {banner.isActive ? "فعال" : "غیرفعال"}
                      </span>

                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(banner.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* =========================
          Upload Form
      ========================= */}
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-lg">آپلود تصویر جدید</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Category */}
            <div>
              <label className="text-sm font-medium">دسته بندی</label>

              <Select
                value={String(selectedCategory || 1)}
                onValueChange={(value) =>
                  form.setValue("category", Number(value), {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
              >
                <SelectTrigger className="mt-1 w-full">
                  <SelectValue placeholder="دسته بندی را انتخاب کنید" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">تاپ بار</SelectItem>
                  <SelectItem value="2">اسلایدر</SelectItem>
                </SelectContent>
              </Select>

              {topBarFull && (
                <p className="mt-1 text-xs text-amber-600">
                  فقط یک بنر تاپ بار مجاز است؛ برای آپلود بنر جدید، بنر موجود را
                  حذف کنید.
                </p>
              )}

              {form.formState.errors.category && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.category.message}
                </p>
              )}
            </div>

            {/* File */}
            <div>
              <label className="text-sm font-medium">تصویر</label>

              <Input
                type="file"
                accept="image/*"
                onChange={(event) => handleFileChange(event.target.files?.[0])}
              />

              {form.formState.errors.file && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.file.message}
                </p>
              )}
            </div>

            {/* Preview */}
            {preview && (
              <div className="relative overflow-hidden rounded-lg border">
                <img
                  src={preview}
                  alt="پیش‌نمایش"
                  className="h-48 w-full object-cover"
                />

                <button
                  type="button"
                  onClick={removeFile}
                  className="absolute right-2 top-2 rounded-full bg-black/70 p-1 text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Submit */}
            <Button
              type="submit"
              className="w-full gap-2"
              disabled={isUploading || !selectedFile || topBarFull}
            >
              {isUploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}

              {isUploading ? "در حال آپلود..." : "آپلود"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
