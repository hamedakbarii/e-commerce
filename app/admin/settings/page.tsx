"use client";

import { useState } from "react";
import Image from "next/image";
import { toast } from "@/lib/toast";
import { FaSave, FaUndo, FaUpload } from "@/components/Icons";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminFooterPage from "@/app/admin/footer/page";
import {
  useGeneralSettings,
  useUpdateGeneralSettings,
} from "@/hooks/useGeneralSettings";
import type { GeneralSettings } from "@/services/settingsService";
import { cleanSettingText } from "@/services/settingsService";
import { fileStore, getFileUrl } from "@/services/fileStoreService";

const emptyGeneralForm: GeneralSettings = {
  logo: null,
  siteTitle: "",
  description: "",
  homePageShowLatestProducts: true,
  homePageShowArticles: true,
  homePageShowBrands: true,
  homePageShowRecommendedProducts: true,
  homePageShowCategories: true,
};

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
        : 0,
  };
}

function toGeneralForm(data?: GeneralSettings | null): GeneralSettings {
  if (!data) return emptyGeneralForm;

  const logoUrl = cleanSettingText(data.logo?.url);
  const logoFileId = data.logo?.fileId ?? 0;

  return {
    logo:
      logoUrl || logoFileId > 0
        ? {
            url: logoUrl,
            fileId: logoFileId,
          }
        : null,
    siteTitle: cleanSettingText(data.siteTitle),
    description: cleanSettingText(data.description),
    homePageShowLatestProducts: data.homePageShowLatestProducts ?? true,
    homePageShowArticles: data.homePageShowArticles ?? true,
    homePageShowBrands: data.homePageShowBrands ?? true,
    homePageShowRecommendedProducts:
      data.homePageShowRecommendedProducts ?? true,
    homePageShowCategories: data.homePageShowCategories ?? true,
  };
}

type ToggleKey =
  | "homePageShowLatestProducts"
  | "homePageShowArticles"
  | "homePageShowBrands"
  | "homePageShowRecommendedProducts"
  | "homePageShowCategories";

const toggleFields: Array<{
  key: ToggleKey;
  label: string;
  description: string;
}> = [
  {
    key: "homePageShowLatestProducts",
    label: "نمایش آخرین محصولات",
    description: "بخش آخرین محصولات در صفحه اصلی نمایش داده شود",
  },
  {
    key: "homePageShowRecommendedProducts",
    label: "نمایش محصولات پیشنهادی",
    description: "بخش محصولات پیشنهادی در صفحه اصلی نمایش داده شود",
  },
  {
    key: "homePageShowCategories",
    label: "نمایش دستهبندیها",
    description: "بخش دستهبندیهای محبوب در صفحه اصلی نمایش داده شود",
  },
  {
    key: "homePageShowArticles",
    label: "نمایش مقالات",
    description: "بخش مقالات در صفحه اصلی نمایش داده شود",
  },
  {
    key: "homePageShowBrands",
    label: "نمایش برندها",
    description: "بخش برندها در صفحه اصلی نمایش داده شود",
  },
];

export default function AdminSettingsPage() {
  const { data, isLoading } = useGeneralSettings();
  const updateGeneralSettings = useUpdateGeneralSettings();
  const [form, setForm] = useState<GeneralSettings>(emptyGeneralForm);
  const [uploading, setUploading] = useState(false);
  const [syncedData, setSyncedData] = useState(data);

  if (data !== syncedData) {
    setSyncedData(data);
    setForm(toGeneralForm(data));
  }

  const setField = <K extends keyof GeneralSettings>(
    field: K,
    value: GeneralSettings[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleUploadLogo = async (file?: File) => {
    if (!file) return;

    setUploading(true);
    try {
      const result: unknown = await fileStore.upload({ file, category: 0 });
      const uploaded = extractUploadedFile(result);

      if (!uploaded.url) {
        throw new Error("آدرس فایل در پاسخ پیدا نشد");
      }

      setField("logo", { url: uploaded.url, fileId: uploaded.fileId });
      toast.success("لوگوی سایت آپلود شد");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "خطا در آپلود لوگو");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    try {
      const logoUrl = form.logo?.url?.trim();

      await updateGeneralSettings.mutateAsync({
        ...form,
        logo: logoUrl
          ? { url: logoUrl, fileId: form.logo?.fileId ?? 0 }
          : null,
      });

      toast.success("تنظیمات عمومی با موفقیت ذخیره شد");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "خطا در ذخیره تنظیمات");
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold">تنظیمات</h1>
        <p className="mt-1 text-sm text-gray-500">
          مدیریت تنظیمات عمومی و فوتر فروشگاه
        </p>
      </div>

      <Tabs defaultValue="general" dir="rtl">
        <TabsList>
          <TabsTrigger value="general">تنظیمات عمومی</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-6 space-y-6">
          <Tabs defaultValue="info" dir="rtl">
            <TabsList>
              <TabsTrigger value="info">اطلاعات کلی</TabsTrigger>
              <TabsTrigger value="footer">تنظیمات فوتر</TabsTrigger>
            </TabsList>

            <TabsContent value="info" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                  <CardTitle>اطلاعات کلی سایت</CardTitle>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setForm(toGeneralForm(data))}
                  >
                    <FaUndo className="ml-2 size-4" />
                    بازگردانی
                  </Button>
                </CardHeader>
                <CardContent className="space-y-5">
                  {isLoading ? (
                    <p className="text-sm text-gray-500">
                      در حال دریافت تنظیمات...
                    </p>
                  ) : (
                    <>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="site-title">عنوان سایت</Label>
                          <Input
                            id="site-title"
                            value={form.siteTitle}
                            onChange={(event) =>
                              setField("siteTitle", event.target.value)
                            }
                            placeholder="آشاپ"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="site-logo">آدرس لوگو</Label>
                          <div className="flex items-start gap-3">
                            <div className="relative size-14 shrink-0 overflow-hidden rounded-lg border bg-gray-50">
                              {form.logo?.url ? (
                                <Image
                                  src={getFileUrl(form.logo.url)}
                                  alt="پیش‌نمایش لوگوی سایت"
                                  fill
                                  unoptimized
                                  sizes="56px"
                                  className="object-contain p-1"
                                />
                              ) : (
                                <span className="flex size-full items-center justify-center text-[10px] text-gray-400">
                                  بدون لوگو
                                </span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1 space-y-2">
                              <Input
                                id="site-logo"
                                dir="ltr"
                                value={form.logo?.url ?? ""}
                                onChange={(event) =>
                                  setField("logo", {
                                    url: event.target.value,
                                    fileId: form.logo?.fileId ?? 0,
                                  })
                                }
                                placeholder="https://..."
                              />
                              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50">
                                <FaUpload className="h-4 w-4" />
                                {uploading ? "در حال آپلود..." : "آپلود لوگو"}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  disabled={uploading}
                                  onChange={(event) => {
                                    void handleUploadLogo(
                                      event.target.files?.[0],
                                    );
                                    event.target.value = "";
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="site-logo-file">شناسه فایل لوگو</Label>
                          <Input
                            id="site-logo-file"
                            dir="ltr"
                            type="number"
                            value={form.logo?.fileId ?? ""}
                            onChange={(event) =>
                              setField("logo", {
                                url: form.logo?.url ?? "",
                                fileId: event.target.value
                                  ? Number(event.target.value)
                                  : 0,
                              })
                            }
                            placeholder="FileId"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="site-description">توضیحات سایت</Label>
                        <textarea
                          id="site-description"
                          value={form.description}
                          onChange={(event) =>
                            setField("description", event.target.value)
                          }
                          rows={3}
                          className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                          placeholder="توضیح کوتاه درباره فروشگاه..."
                        />
                      </div>

                      <div className="space-y-3 rounded-xl border p-4">
                        {toggleFields.map((item) => (
                          <div
                            key={item.key as string}
                            className="flex items-center justify-between gap-4"
                          >
                            <div>
                              <p className="text-sm font-bold">{item.label}</p>
                              <p className="text-xs text-gray-500">
                                {item.description}
                              </p>
                            </div>
                            <Switch
                              checked={Boolean(form[item.key])}
                              onCheckedChange={(checked) =>
                                setField(item.key, checked)
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  <div className="flex justify-end">
                    <Button
                      type="button"
                      onClick={handleSave}
                      disabled={updateGeneralSettings.isPending}
                    >
                      <FaSave className="ml-2 size-4" />
                      {updateGeneralSettings.isPending
                        ? "در حال ذخیره..."
                        : "ذخیره تنظیمات"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="footer" className="mt-6">
              <AdminFooterPage />
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>
    </div>
  );
}
