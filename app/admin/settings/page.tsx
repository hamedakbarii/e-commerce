"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  FaStore,
  FaGlobe,
  FaMoneyBillWave,
  FaShippingFast,
  FaEnvelope,
  FaPalette,
  FaPlug,
  FaBell,
  FaSave,
  FaUndo,
  FaPlus,
  FaTrash,
} from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useFooterSettings,
  useUpdateFooterSettings,
} from "@/hooks/useFooterSettings";
import type {
  FooterQuickLink,
  FooterSettings,
  FooterSocialNetwork,
} from "@/services/settingsService";

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState("general");
  const [isLoading, setIsLoading] = useState(false);

  // State برای هر بخش
  const [generalSettings, setGeneralSettings] = useState({
    storeName: "فروشگاه من",
    storeDescription: "بهترین فروشگاه اینترنتی",
    storeEmail: "info@mystore.com",
    storePhone: "۰۲۱-۱۲۳۴-۵۶۷۸",
    storeAddress: "تهران، خیابان ولیعصر، پلاک ۱۲۳",
  });

  const [appearanceSettings, setAppearanceSettings] = useState({
    primaryColor: "#6366f1",
    secondaryColor: "#8b5cf6",
    darkMode: false,
    rtl: true,
    showBanner: true,
  });

  const [paymentSettings, setPaymentSettings] = useState({
    currency: "IRR",
    taxRate: 9,
    shippingCost: 5.99,
    freeShippingThreshold: 50,
    paymentMethods: {
      online: true,
      cod: true,
      card: false,
    },
  });

  const [notificationSettings, setNotificationSettings] = useState({
    orderCreated: true,
    orderShipped: true,
    orderDelivered: true,
    stockAlert: true,
    marketingEmails: false,
  });

  const emptyFooterForm: FooterSettings = {
    logoAddress: "",
    title: "",
    landlinePhone: "",
    mobilePhone: "",
    quickLinks: [],
    socialNetworks: [],
  };

  const [footerForm, setFooterForm] = useState<FooterSettings>(emptyFooterForm);
  const { data: footerData, isLoading: footerLoading } = useFooterSettings();
  const updateFooterSettings = useUpdateFooterSettings();

  const [syncedFooterData, setSyncedFooterData] = useState(footerData);
  if (footerData !== syncedFooterData) {
    setSyncedFooterData(footerData);
    if (footerData) {
      setFooterForm({
        logoAddress: footerData.logoAddress ?? "",
        title: footerData.title ?? "",
        landlinePhone: footerData.landlinePhone ?? "",
        mobilePhone: footerData.mobilePhone ?? "",
        quickLinks: (footerData.quickLinks ?? []).map((link, index) => ({
          title: link.title ?? "",
          address: link.address ?? "",
          isActive: link.isActive ?? true,
          order: Number.isFinite(link.order) ? link.order : index,
        })),
        socialNetworks: (footerData.socialNetworks ?? []).map(
          (social, index) => ({
            type: social.type ?? "",
            logoAddress: social.logoAddress ?? "",
            address: social.address ?? "",
            isActive: social.isActive ?? true,
            order: Number.isFinite(social.order) ? social.order : index,
          }),
        ),
      });
    }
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
    field: keyof FooterSocialNetwork,
    value: string | boolean | number,
  ) => {
    setFooterForm((current) => ({
      ...current,
      socialNetworks: current.socialNetworks.map((social, i) =>
        i === index ? { ...social, [field]: value } : social,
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
          logoAddress: "",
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

  const handleSaveFooter = async () => {
    const payload: FooterSettings = {
      logoAddress: footerForm.logoAddress.trim(),
      title: footerForm.title.trim(),
      landlinePhone: footerForm.landlinePhone.trim(),
      mobilePhone: footerForm.mobilePhone.trim(),
      quickLinks: footerForm.quickLinks.map((link, index) => ({
        title: link.title.trim(),
        address: link.address.trim(),
        isActive: Boolean(link.isActive),
        order: Number.isFinite(Number(link.order)) ? Number(link.order) : index,
      })),
      socialNetworks: footerForm.socialNetworks.map((social, index) => ({
        type: social.type.trim(),
        logoAddress: social.logoAddress.trim(),
        address: social.address.trim(),
        isActive: Boolean(social.isActive),
        order: Number.isFinite(Number(social.order))
          ? Number(social.order)
          : index,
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

  const handleSave = async () => {
    if (activeTab === "footer") {
      await handleSaveFooter();
      return;
    }

    setIsLoading(true);
    // اینجا API ذخیره تنظیمات رو صدا بزن
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsLoading(false);
    alert("تنظیمات با موفقیت ذخیره شد!");
  };

  const handleReset = () => {
    if (confirm("آیا مطمئن هستید؟ همه تنظیمات به حالت پیش‌فرض برمیگرده.")) {
      if (activeTab === "footer") {
        if (footerData) {
          setFooterForm({
            logoAddress: footerData.logoAddress ?? "",
            title: footerData.title ?? "",
            landlinePhone: footerData.landlinePhone ?? "",
            mobilePhone: footerData.mobilePhone ?? "",
            quickLinks: (footerData.quickLinks ?? []).map((link, index) => ({
              title: link.title ?? "",
              address: link.address ?? "",
              isActive: link.isActive ?? true,
              order: Number.isFinite(link.order) ? link.order : index,
            })),
            socialNetworks: (footerData.socialNetworks ?? []).map(
              (social, index) => ({
                type: social.type ?? "",
                logoAddress: social.logoAddress ?? "",
                address: social.address ?? "",
                isActive: social.isActive ?? true,
                order: Number.isFinite(social.order) ? social.order : index,
              }),
            ),
          });
        } else {
          setFooterForm(emptyFooterForm);
        }
        toast.success("تنظیمات فوتر به آخرین مقدار ذخیره‌شده بازگشت");
        return;
      }

      // ریست کردن به حالت اولیه
      alert("تنظیمات به حالت پیش‌فرض بازگشت!");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">تنظیمات فروشگاه</h1>
          <p className="text-gray-500 mt-1">
            مدیریت تنظیمات فروشگاه، ظاهر، پرداخت و اطلاع‌رسانی‌ها
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleReset}>
            <FaUndo className="ml-2 h-4 w-4" />
            بازنشانی
          </Button>
          <Button
            onClick={handleSave}
            disabled={isLoading || updateFooterSettings.isPending}
          >
            <FaSave className="ml-2 h-4 w-4" />
            {isLoading || updateFooterSettings.isPending
              ? "در حال ذخیره..."
              : "ذخیره تنظیمات"}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
          <TabsTrigger value="general" className="gap-2">
            <FaStore className="h-4 w-4" />
            <span className="hidden sm:inline">عمومی</span>
          </TabsTrigger>
          <TabsTrigger value="appearance" className="gap-2">
            <FaPalette className="h-4 w-4" />
            <span className="hidden sm:inline">ظاهر</span>
          </TabsTrigger>
          <TabsTrigger value="payment" className="gap-2">
            <FaMoneyBillWave className="h-4 w-4" />
            <span className="hidden sm:inline">پرداخت</span>
          </TabsTrigger>
          <TabsTrigger value="shipping" className="gap-2">
            <FaShippingFast className="h-4 w-4" />
            <span className="hidden sm:inline">ارسال</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <FaBell className="h-4 w-4" />
            <span className="hidden sm:inline">اطلاع‌رسانی</span>
          </TabsTrigger>
          <TabsTrigger value="footer" className="gap-2">
            <FaGlobe className="h-4 w-4" />
            <span className="hidden sm:inline">فوتر</span>
          </TabsTrigger>
          <TabsTrigger value="integrations" className="gap-2">
            <FaPlug className="h-4 w-4" />
            <span className="hidden sm:inline">اتصال‌ها</span>
          </TabsTrigger>
        </TabsList>

        {/* ====== تب عمومی ====== */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>اطلاعات فروشگاه</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="storeName">نام فروشگاه</Label>
                  <Input
                    id="storeName"
                    value={generalSettings.storeName}
                    onChange={(e) =>
                      setGeneralSettings({
                        ...generalSettings,
                        storeName: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="storeEmail">ایمیل فروشگاه</Label>
                  <Input
                    id="storeEmail"
                    type="email"
                    value={generalSettings.storeEmail}
                    onChange={(e) =>
                      setGeneralSettings({
                        ...generalSettings,
                        storeEmail: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="storePhone">شماره تماس</Label>
                  <Input
                    id="storePhone"
                    value={generalSettings.storePhone}
                    onChange={(e) =>
                      setGeneralSettings({
                        ...generalSettings,
                        storePhone: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="storeDescription">توضیحات فروشگاه</Label>
                  <Input
                    id="storeDescription"
                    value={generalSettings.storeDescription}
                    onChange={(e) =>
                      setGeneralSettings({
                        ...generalSettings,
                        storeDescription: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="storeAddress">آدرس فروشگاه</Label>
                <Input
                  id="storeAddress"
                  value={generalSettings.storeAddress}
                  onChange={(e) =>
                    setGeneralSettings({
                      ...generalSettings,
                      storeAddress: e.target.value,
                    })
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ====== تب ظاهر ====== */}
        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات ظاهری</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="primaryColor">رنگ اصلی</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={appearanceSettings.primaryColor}
                      onChange={(e) =>
                        setAppearanceSettings({
                          ...appearanceSettings,
                          primaryColor: e.target.value,
                        })
                      }
                      className="w-12 h-12 rounded cursor-pointer"
                    />
                    <Input
                      id="primaryColor"
                      value={appearanceSettings.primaryColor}
                      onChange={(e) =>
                        setAppearanceSettings({
                          ...appearanceSettings,
                          primaryColor: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondaryColor">رنگ ثانویه</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={appearanceSettings.secondaryColor}
                      onChange={(e) =>
                        setAppearanceSettings({
                          ...appearanceSettings,
                          secondaryColor: e.target.value,
                        })
                      }
                      className="w-12 h-12 rounded cursor-pointer"
                    />
                    <Input
                      id="secondaryColor"
                      value={appearanceSettings.secondaryColor}
                      onChange={(e) =>
                        setAppearanceSettings({
                          ...appearanceSettings,
                          secondaryColor: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">حالت تاریک</Label>
                    <p className="text-sm text-gray-500">
                      فعال کردن حالت تاریک در فروشگاه
                    </p>
                  </div>
                  <Switch
                    checked={appearanceSettings.darkMode}
                    onCheckedChange={(checked) =>
                      setAppearanceSettings({
                        ...appearanceSettings,
                        darkMode: checked,
                      })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">جهت راست به چپ</Label>
                    <p className="text-sm text-gray-500">فعال کردن حالت RTL</p>
                  </div>
                  <Switch
                    checked={appearanceSettings.rtl}
                    onCheckedChange={(checked) =>
                      setAppearanceSettings({
                        ...appearanceSettings,
                        rtl: checked,
                      })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">نمایش بنر</Label>
                    <p className="text-sm text-gray-500">
                      نمایش بنر تبلیغاتی در صفحه اصلی
                    </p>
                  </div>
                  <Switch
                    checked={appearanceSettings.showBanner}
                    onCheckedChange={(checked) =>
                      setAppearanceSettings({
                        ...appearanceSettings,
                        showBanner: checked,
                      })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ====== تب پرداخت ====== */}
        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات پرداخت</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="currency">واحد پول</Label>
                  <select
                    id="currency"
                    className="w-full p-2 border rounded"
                    value={paymentSettings.currency}
                    onChange={(e) =>
                      setPaymentSettings({
                        ...paymentSettings,
                        currency: e.target.value,
                      })
                    }
                  >
                    <option value="IRR">ریال ایران (IRR)</option>
                    <option value="USD">دلار آمریکا (USD)</option>
                    <option value="EUR">یورو (EUR)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taxRate">نرخ مالیات (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    value={paymentSettings.taxRate}
                    onChange={(e) =>
                      setPaymentSettings({
                        ...paymentSettings,
                        taxRate: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>روش‌های پرداخت</Label>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span>پرداخت آنلاین</span>
                    <Switch
                      checked={paymentSettings.paymentMethods.online}
                      onCheckedChange={(checked) =>
                        setPaymentSettings({
                          ...paymentSettings,
                          paymentMethods: {
                            ...paymentSettings.paymentMethods,
                            online: checked,
                          },
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>پرداخت در محل</span>
                    <Switch
                      checked={paymentSettings.paymentMethods.cod}
                      onCheckedChange={(checked) =>
                        setPaymentSettings({
                          ...paymentSettings,
                          paymentMethods: {
                            ...paymentSettings.paymentMethods,
                            cod: checked,
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ====== تب ارسال ====== */}
        <TabsContent value="shipping">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات ارسال</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="shippingCost">هزینه ارسال (دلار)</Label>
                  <Input
                    id="shippingCost"
                    type="number"
                    value={paymentSettings.shippingCost}
                    onChange={(e) =>
                      setPaymentSettings({
                        ...paymentSettings,
                        shippingCost: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="freeShippingThreshold">
                    ارسال رایگان از مبلغ (دلار)
                  </Label>
                  <Input
                    id="freeShippingThreshold"
                    type="number"
                    value={paymentSettings.freeShippingThreshold}
                    onChange={(e) =>
                      setPaymentSettings({
                        ...paymentSettings,
                        freeShippingThreshold: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ====== تب اطلاع‌رسانی ====== */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات اطلاع‌رسانی</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">سفارش جدید</Label>
                    <p className="text-sm text-gray-500">
                      ارسال ایمیل برای سفارش‌های جدید
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.orderCreated}
                    onCheckedChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        orderCreated: checked,
                      })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">سفارش ارسال شد</Label>
                    <p className="text-sm text-gray-500">
                      ارسال ایمیل هنگام ارسال سفارش
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.orderShipped}
                    onCheckedChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        orderShipped: checked,
                      })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">هشدار موجودی</Label>
                    <p className="text-sm text-gray-500">
                      هشدار هنگام اتمام موجودی محصول
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.stockAlert}
                    onCheckedChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        stockAlert: checked,
                      })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">ایمیل‌های بازاریابی</Label>
                    <p className="text-sm text-gray-500">
                      ارسال ایمیل‌های تبلیغاتی و تخفیف‌ها
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.marketingEmails}
                    onCheckedChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        marketingEmails: checked,
                      })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ====== تب فوتر ====== */}
        <TabsContent value="footer">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>تنظیمات اصلی فوتر</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {footerLoading ? (
                  <p className="text-sm text-gray-500">در حال دریافت تنظیمات فوتر...</p>
                ) : (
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
                        value={footerForm.logoAddress}
                        onChange={(e) =>
                          setFooterField("logoAddress", e.target.value)
                        }
                        placeholder="https://... یا مسیر فایل"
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
                  </div>
                )}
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
                    <div className="md:col-span-3 space-y-2">
                      <Label>آدرس لوگو</Label>
                      <Input
                        dir="ltr"
                        value={social.logoAddress}
                        onChange={(e) =>
                          updateSocialNetwork(index, "logoAddress", e.target.value)
                        }
                        placeholder="آدرس تصویر"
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
        </TabsContent>

        {/* ====== تب اتصال‌ها ====== */}
        <TabsContent value="integrations">
          <Card>
            <CardHeader>
              <CardTitle>اتصال به سرویس‌ها</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <FaPlug className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">درگاه پرداخت</h3>
                  </div>
                  <p className="text-sm text-gray-500">
                    اتصال به زرین‌پال یا به‌پرداخت
                  </p>
                  <Button variant="outline" size="sm">
                    اتصال
                  </Button>
                </div>
                <div className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <FaEnvelope className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">سرویس ایمیل</h3>
                  </div>
                  <p className="text-sm text-gray-500">
                    اتصال به SendGrid یا SMTP
                  </p>
                  <Button variant="outline" size="sm">
                    اتصال
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
