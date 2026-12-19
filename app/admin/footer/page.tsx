"use client";

import { useState } from "react";
import { toast } from "@/lib/toast";
import { FaPlus, FaSave, FaTrash, FaUndo } from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  useFooterSettings,
  useUpdateFooterSettings,
} from "@/hooks/useFooterSettings";
import type {
  FooterCompanyDocument,
  FooterQuickLink,
  FooterSettings,
  FooterStoreBenefit,
} from "@/services/settingsService";

const emptyFooterForm: FooterSettings = {
  logo: { url: "", fileId: null },
  title: "",
  landlinePhone: "",
  mobilePhone: "",
  companyAddress: "",
  quickLinksTitle: "",
  socialNetworksTitle: "",
  quickLinks: [],
  socialNetworks: [],
  companyDocuments: [],
  storeBenefits: [],
};

function toFooterForm(data?: FooterSettings | null): FooterSettings {
  if (!data) return emptyFooterForm;

  return {
    logo: {
      url: data.logo?.url ?? "",
      fileId: data.logo?.fileId ?? null,
    },
    title: data.title ?? "",
    landlinePhone: data.landlinePhone ?? "",
    mobilePhone: data.mobilePhone ?? "",
    companyAddress: data.companyAddress ?? "",
    quickLinksTitle: data.quickLinksTitle ?? "",
    socialNetworksTitle: data.socialNetworksTitle ?? "",
    quickLinks: (data.quickLinks ?? []).map((link, index) => ({
      title: link.title ?? "",
      address: link.address ?? "",
      isActive: link.isActive ?? true,
      order: Number.isFinite(link.order) ? link.order : index,
    })),
    socialNetworks: (data.socialNetworks ?? []).map((social, index) => ({
      type: social.type ?? "",
      logo: {
        url: social.logo?.url ?? "",
        fileId: social.logo?.fileId ?? null,
      },
      address: social.address ?? "",
      isActive: social.isActive ?? true,
      order: Number.isFinite(social.order) ? social.order : index,
    })),
    companyDocuments: (data.companyDocuments ?? []).map((document) => ({
      title: document.title ?? "",
      image: {
        url: document.image?.url ?? "",
        fileId: document.image?.fileId ?? null,
      },
      link: document.link ?? "",
    })),
    storeBenefits: (data.storeBenefits ?? []).map((benefit) => ({
      title: benefit.title ?? "",
      iconName: benefit.iconName ?? "",
    })),
  };
}

export default function AdminFooterPage() {
  const [footerForm, setFooterForm] = useState<FooterSettings>(emptyFooterForm);
  const {
    data: footerData,
    isLoading: footerLoading,
    error: footerError,
    refetch,
  } = useFooterSettings();
  const updateFooterSettings = useUpdateFooterSettings();

  const [syncedFooterData, setSyncedFooterData] = useState(footerData);
  if (footerData !== syncedFooterData) {
    setSyncedFooterData(footerData);
    setFooterForm(toFooterForm(footerData));
  }

  const setFooterField = <K extends keyof FooterSettings>(
    field: K,
    value: FooterSettings[K],
  ) => {
    setFooterForm((current) => ({ ...current, [field]: value }));
  };

  const updateQuickLink = (
    index: number,
    field: keyof FooterQuickLink,
    value: string | boolean | number,
  ) => {
    setFooterForm((current) => ({
      ...current,
      quickLinks: current.quickLinks.map((link, i) =>
        i === index ? { ...link, [field]: value } : link,
      ),
    }));
  };

  const addQuickLink = () => {
    setFooterForm((current) => ({
      ...current,
      quickLinks: [
        ...current.quickLinks,
        {
          title: "",
          address: "",
          isActive: true,
          order: current.quickLinks.length,
        },
      ],
    }));
  };

  const removeQuickLink = (index: number) => {
    setFooterForm((current) => ({
      ...current,
      quickLinks: current.quickLinks.filter((_, i) => i !== index),
    }));
  };

  const updateSocialNetwork = (
    index: number,
    field: "type" | "address" | "isActive" | "order",
    value: string | boolean | number,
  ) => {
    setFooterForm((current) => ({
      ...current,
      socialNetworks: current.socialNetworks.map((social, i) =>
        i === index ? { ...social, [field]: value } : social,
      ),
    }));
  };

  const updateSocialLogo = (
    index: number,
    field: "url" | "fileId",
    value: string,
  ) => {
    setFooterForm((current) => ({
      ...current,
      socialNetworks: current.socialNetworks.map((social, i) =>
        i === index
          ? {
              ...social,
              logo: {
                url: field === "url" ? value : (social.logo?.url ?? ""),
                fileId:
                  field === "fileId"
                    ? value
                      ? Number(value)
                      : null
                    : (social.logo?.fileId ?? null),
              },
            }
          : social,
      ),
    }));
  };

  const addSocialNetwork = () => {
    setFooterForm((current) => ({
      ...current,
      socialNetworks: [
        ...current.socialNetworks,
        {
          type: "",
          logo: { url: "", fileId: null },
          address: "",
          isActive: true,
          order: current.socialNetworks.length,
        },
      ],
    }));
  };

  const removeSocialNetwork = (index: number) => {
    setFooterForm((current) => ({
      ...current,
      socialNetworks: current.socialNetworks.filter((_, i) => i !== index),
    }));
  };

  const updateCompanyDocument = (
    index: number,
    field: "title" | "link" | "imageUrl" | "imageFileId",
    value: string,
  ) => {
    setFooterForm((current) => ({
      ...current,
      companyDocuments: current.companyDocuments.map((document, i) => {
        if (i !== index) return document;

        if (field === "title") return { ...document, title: value };
        if (field === "link") return { ...document, link: value };
        if (field === "imageUrl") {
          return {
            ...document,
            image: { url: value, fileId: document.image?.fileId ?? null },
          };
        }

        return {
          ...document,
          image: {
            url: document.image?.url ?? "",
            fileId: value ? Number(value) : null,
          },
        };
      }),
    }));
  };

  const addCompanyDocument = () => {
    const document: FooterCompanyDocument = {
      title: "",
      image: { url: "", fileId: null },
      link: "",
    };

    setFooterForm((current) => ({
      ...current,
      companyDocuments: [...current.companyDocuments, document],
    }));
  };

  const removeCompanyDocument = (index: number) => {
    setFooterForm((current) => ({
      ...current,
      companyDocuments: current.companyDocuments.filter((_, i) => i !== index),
    }));
  };

  const updateStoreBenefit = (
    index: number,
    field: "title" | "iconName",
    value: string,
  ) => {
    setFooterForm((current) => ({
      ...current,
      storeBenefits: current.storeBenefits.map((benefit, i) =>
        i === index ? { ...benefit, [field]: value } : benefit,
      ),
    }));
  };

  const addStoreBenefit = () => {
    const benefit: FooterStoreBenefit = { title: "", iconName: "" };

    setFooterForm((current) => ({
      ...current,
      storeBenefits: [...current.storeBenefits, benefit],
    }));
  };

  const removeStoreBenefit = (index: number) => {
    setFooterForm((current) => ({
      ...current,
      storeBenefits: current.storeBenefits.filter((_, i) => i !== index),
    }));
  };

  const handleSaveFooter = async () => {
    const payload: FooterSettings = {
      logo: {
        url: footerForm.logo?.url?.trim() || null,
        fileId: footerForm.logo?.fileId ?? null,
      },
      title: footerForm.title.trim(),
      landlinePhone: footerForm.landlinePhone.trim(),
      mobilePhone: footerForm.mobilePhone.trim(),
      companyAddress: footerForm.companyAddress.trim(),
      quickLinksTitle: footerForm.quickLinksTitle.trim(),
      socialNetworksTitle: footerForm.socialNetworksTitle.trim(),
      quickLinks: footerForm.quickLinks.map((link, index) => ({
        title: link.title.trim(),
        address: link.address.trim(),
        isActive: Boolean(link.isActive),
        order: Number.isFinite(Number(link.order)) ? Number(link.order) : index,
      })),
      socialNetworks: footerForm.socialNetworks.map((social, index) => ({
        type: social.type.trim(),
        logo: {
          url: social.logo?.url?.trim() || null,
          fileId: social.logo?.fileId ?? null,
        },
        address: social.address.trim(),
        isActive: Boolean(social.isActive),
        order: Number.isFinite(Number(social.order))
          ? Number(social.order)
          : index,
      })),
      companyDocuments: footerForm.companyDocuments.map((document) => ({
        title: document.title.trim(),
        image: {
          url: document.image?.url?.trim() || null,
          fileId: document.image?.fileId ?? null,
        },
        link: document.link.trim(),
      })),
      storeBenefits: footerForm.storeBenefits.map((benefit) => ({
        title: benefit.title.trim(),
        iconName: benefit.iconName.trim(),
      })),
    };

    try {
      await updateFooterSettings.mutateAsync(payload);
      toast.success("تنظیمات فوتر با موفقیت ذخیره شد");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "خطا در ذخیره تنظیمات فوتر",
      );
    }
  };

  const handleReset = () => {
    if (!footerData) {
      toast.error("تنظیمات فوتر هنوز دریافت نشده است");
      return;
    }

    if (!confirm("تغییرات ذخیره‌نشده لغو و به آخرین مقدار ذخیره‌شده بازگردد؟")) {
      return;
    }

    setFooterForm(toFooterForm(footerData));
    toast.success("تنظیمات فوتر به آخرین مقدار ذخیره‌شده بازگشت");
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold">تنظیمات فوتر</h1>
          <p className="mt-1 text-gray-500">مدیریت اطلاعات و بخش‌های فوتر فروشگاه</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={handleReset}
            disabled={footerLoading || updateFooterSettings.isPending}
          >
            <FaUndo className="ml-2 h-4 w-4" />
            بازنشانی
          </Button>
          <Button
            onClick={handleSaveFooter}
            disabled={footerLoading || updateFooterSettings.isPending}
          >
            <FaSave className="ml-2 h-4 w-4" />
            {updateFooterSettings.isPending
              ? "در حال ذخیره..."
              : "ذخیره تنظیمات فوتر"}
          </Button>
        </div>
      </div>

      {footerLoading ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-gray-500">
            در حال دریافت تنظیمات فوتر...
          </CardContent>
        </Card>
      ) : footerError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-red-600">{(footerError as Error).message}</p>
            <Button variant="outline" onClick={() => refetch()}>
              تلاش مجدد
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات اصلی فوتر</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="footer-title">عنوان</Label>
                  <Input
                    id="footer-title"
                    value={footerForm.title}
                    onChange={(e) => setFooterField("title", e.target.value)}
                    placeholder="نام فروشگاه"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="footer-logo">آدرس لوگو</Label>
                  <Input
                    id="footer-logo"
                    dir="ltr"
                    value={footerForm.logo?.url ?? ""}
                    onChange={(e) =>
                      setFooterField("logo", {
                        url: e.target.value,
                        fileId: footerForm.logo?.fileId ?? null,
                      })
                    }
                    placeholder="https://... یا مسیر فایل"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="footer-logo-file-id">شناسه فایل لوگو</Label>
                  <Input
                    id="footer-logo-file-id"
                    dir="ltr"
                    type="number"
                    value={footerForm.logo?.fileId ?? ""}
                    onChange={(e) =>
                      setFooterField("logo", {
                        url: footerForm.logo?.url ?? "",
                        fileId: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    placeholder="شناسه فایل (اختیاری)"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="footer-company-address">آدرس شرکت</Label>
                  <Input
                    id="footer-company-address"
                    value={footerForm.companyAddress}
                    onChange={(e) =>
                      setFooterField("companyAddress", e.target.value)
                    }
                    placeholder="تهران، ..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="footer-landline">تلفن ثابت</Label>
                  <Input
                    id="footer-landline"
                    value={footerForm.landlinePhone}
                    onChange={(e) =>
                      setFooterField("landlinePhone", e.target.value)
                    }
                    placeholder="۰۲۱-۱۲۳۴۵۶۷۸"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="footer-mobile">تلفن همراه</Label>
                  <Input
                    id="footer-mobile"
                    value={footerForm.mobilePhone}
                    onChange={(e) =>
                      setFooterField("mobilePhone", e.target.value)
                    }
                    placeholder="۰۹۱۲..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="footer-quick-links-title">
                    عنوان لینک‌های سریع
                  </Label>
                  <Input
                    id="footer-quick-links-title"
                    value={footerForm.quickLinksTitle}
                    onChange={(e) =>
                      setFooterField("quickLinksTitle", e.target.value)
                    }
                    placeholder="دسترسی سریع"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="footer-social-title">
                    عنوان شبکه‌های اجتماعی
                  </Label>
                  <Input
                    id="footer-social-title"
                    value={footerForm.socialNetworksTitle}
                    onChange={(e) =>
                      setFooterField("socialNetworksTitle", e.target.value)
                    }
                    placeholder="شبکه‌های اجتماعی"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle>لینک‌های سریع</CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={addQuickLink}>
                <FaPlus className="ml-2 h-4 w-4" />
                افزودن لینک
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {footerForm.quickLinks.length === 0 && (
                <p className="text-sm text-gray-500">لینکی ثبت نشده است.</p>
              )}
              {footerForm.quickLinks.map((link, index) => (
                <div
                  key={`quick-link-${index}`}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 border rounded-lg p-4"
                >
                  <div className="md:col-span-3 space-y-2">
                    <Label>عنوان</Label>
                    <Input
                      value={link.title}
                      onChange={(e) =>
                        updateQuickLink(index, "title", e.target.value)
                      }
                    />
                  </div>
                  <div className="md:col-span-4 space-y-2">
                    <Label>آدرس</Label>
                    <Input
                      dir="ltr"
                      value={link.address}
                      onChange={(e) =>
                        updateQuickLink(index, "address", e.target.value)
                      }
                      placeholder="/products یا https://..."
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <Label>ترتیب</Label>
                    <Input
                      type="number"
                      value={link.order}
                      onChange={(e) =>
                        updateQuickLink(index, "order", Number(e.target.value))
                      }
                    />
                  </div>
                  <div className="md:col-span-2 flex items-center justify-between gap-2 pt-6">
                    <Label htmlFor={`quick-active-${index}`} className="text-sm">
                      فعال
                    </Label>
                    <Switch
                      id={`quick-active-${index}`}
                      checked={link.isActive}
                      onCheckedChange={(checked) =>
                        updateQuickLink(index, "isActive", checked)
                      }
                    />
                  </div>
                  <div className="md:col-span-1 flex items-end justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeQuickLink(index)}
                      aria-label="حذف لینک"
                    >
                      <FaTrash className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle>شبکه‌های اجتماعی</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addSocialNetwork}
              >
                <FaPlus className="ml-2 h-4 w-4" />
                افزودن شبکه
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {footerForm.socialNetworks.length === 0 && (
                <p className="text-sm text-gray-500">شبکه اجتماعی ثبت نشده است.</p>
              )}
              {footerForm.socialNetworks.map((social, index) => (
                <div
                  key={`social-${index}`}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 border rounded-lg p-4"
                >
                  <div className="md:col-span-2 space-y-2">
                    <Label>نوع</Label>
                    <Input
                      value={social.type}
                      onChange={(e) =>
                        updateSocialNetwork(index, "type", e.target.value)
                      }
                      placeholder="instagram"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <Label>آدرس لوگو</Label>
                    <Input
                      dir="ltr"
                      value={social.logo?.url ?? ""}
                      onChange={(e) =>
                        updateSocialLogo(index, "url", e.target.value)
                      }
                      placeholder="آدرس تصویر"
                    />
                  </div>
                  <div className="md:col-span-1 space-y-2">
                    <Label>شناسه فایل</Label>
                    <Input
                      dir="ltr"
                      type="number"
                      value={social.logo?.fileId ?? ""}
                      onChange={(e) =>
                        updateSocialLogo(index, "fileId", e.target.value)
                      }
                      placeholder="FileId"
                    />
                  </div>
                  <div className="md:col-span-3 space-y-2">
                    <Label>آدرس لینک</Label>
                    <Input
                      dir="ltr"
                      value={social.address}
                      onChange={(e) =>
                        updateSocialNetwork(index, "address", e.target.value)
                      }
                      placeholder="https://..."
                    />
                  </div>
                  <div className="md:col-span-1 space-y-2">
                    <Label>ترتیب</Label>
                    <Input
                      type="number"
                      value={social.order}
                      onChange={(e) =>
                        updateSocialNetwork(index, "order", Number(e.target.value))
                      }
                    />
                  </div>
                  <div className="md:col-span-2 flex items-center justify-between gap-2 pt-6">
                    <Label htmlFor={`social-active-${index}`} className="text-sm">
                      فعال
                    </Label>
                    <Switch
                      id={`social-active-${index}`}
                      checked={social.isActive}
                      onCheckedChange={(checked) =>
                        updateSocialNetwork(index, "isActive", checked)
                      }
                    />
                  </div>
                  <div className="md:col-span-1 flex items-end justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeSocialNetwork(index)}
                      aria-label="حذف شبکه اجتماعی"
                    >
                      <FaTrash className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle>مستندات شرکت</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addCompanyDocument}
              >
                <FaPlus className="ml-2 h-4 w-4" />
                افزودن مستند
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {footerForm.companyDocuments.length === 0 && (
                <p className="text-sm text-gray-500">مستندی ثبت نشده است.</p>
              )}
              {footerForm.companyDocuments.map((document, index) => (
                <div
                  key={`company-document-${index}`}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 border rounded-lg p-4"
                >
                  <div className="md:col-span-3 space-y-2">
                    <Label>عنوان</Label>
                    <Input
                      value={document.title}
                      onChange={(e) =>
                        updateCompanyDocument(index, "title", e.target.value)
                      }
                      placeholder="نماد اعتماد"
                    />
                  </div>
                  <div className="md:col-span-3 space-y-2">
                    <Label>آدرس تصویر</Label>
                    <Input
                      dir="ltr"
                      value={document.image?.url ?? ""}
                      onChange={(e) =>
                        updateCompanyDocument(index, "imageUrl", e.target.value)
                      }
                      placeholder="آدرس تصویر"
                    />
                  </div>
                  <div className="md:col-span-1 space-y-2">
                    <Label>شناسه فایل</Label>
                    <Input
                      dir="ltr"
                      type="number"
                      value={document.image?.fileId ?? ""}
                      onChange={(e) =>
                        updateCompanyDocument(
                          index,
                          "imageFileId",
                          e.target.value,
                        )
                      }
                      placeholder="FileId"
                    />
                  </div>
                  <div className="md:col-span-3 space-y-2">
                    <Label>لینک</Label>
                    <Input
                      dir="ltr"
                      value={document.link}
                      onChange={(e) =>
                        updateCompanyDocument(index, "link", e.target.value)
                      }
                      placeholder="https://..."
                    />
                  </div>
                  <div className="md:col-span-2 flex items-end justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeCompanyDocument(index)}
                      aria-label="حذف مستند"
                    >
                      <FaTrash className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle>مزایای فروشگاه</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addStoreBenefit}
              >
                <FaPlus className="ml-2 h-4 w-4" />
                افزودن مزیت
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {footerForm.storeBenefits.length === 0 && (
                <p className="text-sm text-gray-500">مزیتی ثبت نشده است.</p>
              )}
              {footerForm.storeBenefits.map((benefit, index) => (
                <div
                  key={`store-benefit-${index}`}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 border rounded-lg p-4"
                >
                  <div className="md:col-span-5 space-y-2">
                    <Label>عنوان</Label>
                    <Input
                      value={benefit.title}
                      onChange={(e) =>
                        updateStoreBenefit(index, "title", e.target.value)
                      }
                      placeholder="ارسال سریع"
                    />
                  </div>
                  <div className="md:col-span-5 space-y-2">
                    <Label>نام آیکون</Label>
                    <Input
                      dir="ltr"
                      value={benefit.iconName}
                      onChange={(e) =>
                        updateStoreBenefit(index, "iconName", e.target.value)
                      }
                      placeholder="Truck"
                    />
                  </div>
                  <div className="md:col-span-2 flex items-end justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeStoreBenefit(index)}
                      aria-label="حذف مزیت"
                    >
                      <FaTrash className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button
              type="button"
              onClick={handleSaveFooter}
              disabled={updateFooterSettings.isPending}
            >
              <FaSave className="ml-2 h-4 w-4" />
              {updateFooterSettings.isPending
                ? "در حال ذخیره..."
                : "ذخیره تنظیمات فوتر"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
