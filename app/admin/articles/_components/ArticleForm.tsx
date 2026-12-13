"use client";

import { useState } from "react";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { fileStore } from "@/services/fileStoreService";
import type { Article, ArticleRequest } from "@/services/articleService";

function toDatetimeLocal(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocal(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

export interface ArticleFormValues {
  title: string;
  slug: string;
  shortDescription: string;
  content: string;
  imageUrl: string;
  imageFileId: string;
  categoryIds: string;
  publishedAt: string;
  isPublish: boolean;
  authorName: string;
}

export function articleToFormValues(article?: Article | null): ArticleFormValues {
  const imageUrl =
    typeof article?.image === "string"
      ? article.image
      : article?.image?.url ?? "";
  const imageFileId =
    typeof article?.image === "object" && article?.image?.fileId != null
      ? String(article.image.fileId)
      : "";
  return {
    title: article?.title ?? "",
    slug: article?.slug ?? "",
    shortDescription: article?.shortDescription ?? "",
    content: article?.content ?? "",
    imageUrl,
    imageFileId,
    categoryIds: (article?.categories ?? [])
      .map((c) => c.categoryId)
      .join(", "),
    publishedAt: toDatetimeLocal(article?.publishedAt),
    isPublish: article?.isPublish ?? false,
    authorName: article?.authorName ?? "",
  };
}

export function formValuesToPayload(values: ArticleFormValues): ArticleRequest {
  const categoryIds = values.categoryIds
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);

  const url = values.imageUrl.trim();
  const fileIdNum = Number(values.imageFileId);
  const image =
    url || Number.isFinite(fileIdNum)
      ? {
          url: url || null,
          fileId: Number.isFinite(fileIdNum) && fileIdNum > 0 ? fileIdNum : null,
        }
      : null;

  return {
    title: values.title.trim(),
    slug: values.slug.trim(),
    shortDescription: values.shortDescription.trim(),
    content: values.content,
    image,
    categoryIds,
    publishedAt: fromDatetimeLocal(values.publishedAt),
    isPublish: values.isPublish,
    authorName: values.authorName.trim(),
  };
}

interface Props {
  initialValues?: ArticleFormValues;
  loading?: boolean;
  submitLabel: string;
  onSubmit: (payload: ArticleRequest) => Promise<void>;
}

export default function ArticleForm({
  initialValues,
  loading,
  submitLabel,
  onSubmit,
}: Props) {
  const [values, setValues] = useState<ArticleFormValues>(
    initialValues ?? articleToFormValues(),
  );
  const [uploading, setUploading] = useState(false);

  const setField = <K extends keyof ArticleFormValues>(
    field: K,
    value: ArticleFormValues[K],
  ) => setValues((c) => ({ ...c, [field]: value }));

  const handleUpload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const res: unknown = await fileStore.upload({ file, category: 0 });
      const obj = (res && typeof res === "object" ? res : {}) as Record<string, unknown>;
      const data = (obj.data && typeof obj.data === "object" ? obj.data : obj) as Record<string, unknown>;
      const url = (data.filePath ?? data.url ?? data.path ?? data.fileUrl ?? "") as string;
      const id = (data.id ?? data.fileId ?? null) as number | string | null;
      if (url) setField("imageUrl", String(url));
      if (id != null) setField("imageFileId", String(id));
      if (!url && id == null) {
        toast.error("آپلود شد ولی آدرس فایل در پاسخ پیدا نشد");
      } else {
        toast.success("تصویر آپلود شد");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا در آپلود تصویر");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!values.title.trim()) {
      toast.error("عنوان مقاله الزامی است");
      return;
    }
    if (!values.slug.trim()) {
      toast.error("اسلاگ مقاله الزامی است");
      return;
    }
    await onSubmit(formValuesToPayload(values));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>اطلاعات مقاله</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="title">عنوان *</Label>
            <Input
              id="title"
              value={values.title}
              onChange={(e) => setField("title", e.target.value)}
              placeholder="عنوان مقاله"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">اسلاگ *</Label>
            <Input
              id="slug"
              dir="ltr"
              value={values.slug}
              onChange={(e) => setField("slug", e.target.value)}
              placeholder="my-article-slug"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="authorName">نام نویسنده</Label>
            <Input
              id="authorName"
              value={values.authorName}
              onChange={(e) => setField("authorName", e.target.value)}
              placeholder="نام نویسنده"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="publishedAt">تاریخ انتشار</Label>
            <Input
              id="publishedAt"
              type="datetime-local"
              dir="ltr"
              value={values.publishedAt}
              onChange={(e) => setField("publishedAt", e.target.value)}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="shortDescription">خلاصه</Label>
            <textarea
              id="shortDescription"
              className="min-h-24 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              value={values.shortDescription}
              onChange={(e) => setField("shortDescription", e.target.value)}
              placeholder="خلاصه کوتاه مقاله"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="content">محتوا</Label>
            <textarea
              id="content"
              className="min-h-48 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              value={values.content}
              onChange={(e) => setField("content", e.target.value)}
              placeholder="محتوای مقاله (HTML یا متن)"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>تصویر و دسته‌بندی</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="imageUrl">آدرس تصویر (URL)</Label>
            <Input
              id="imageUrl"
              dir="ltr"
              value={values.imageUrl}
              onChange={(e) => setField("imageUrl", e.target.value)}
              placeholder="https://... یا مسیر فایل"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="imageFileId">شناسه فایل (FileId)</Label>
            <Input
              id="imageFileId"
              dir="ltr"
              type="number"
              value={values.imageFileId}
              onChange={(e) => setField("imageFileId", e.target.value)}
              placeholder="مثلاً 12"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="imageUpload">آپلود تصویر</Label>
            <Input
              id="imageUpload"
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
            {uploading && (
              <p className="text-xs text-gray-500">در حال آپلود...</p>
            )}
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="categoryIds">شناسه دسته‌بندی‌ها (CategoryIds)</Label>
            <Input
              id="categoryIds"
              dir="ltr"
              value={values.categoryIds}
              onChange={(e) => setField("categoryIds", e.target.value)}
              placeholder="مثلاً: 1, 2, 3"
            />
            <p className="text-xs text-gray-500">
              شناسه‌ها را با کاما جدا کنید.
            </p>
          </div>
          <div className="flex items-center justify-between rounded-lg border p-4 md:col-span-2">
            <div>
              <Label className="text-base">منتشر شود</Label>
              <p className="text-sm text-gray-500">
                در صورت فعال بودن، مقاله در سایت نمایش داده می‌شود.
              </p>
            </div>
            <Switch
              checked={values.isPublish}
              onCheckedChange={(checked) => setField("isPublish", checked)}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={loading || uploading}>
          {loading ? "در حال ذخیره..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
