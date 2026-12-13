"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Check,
  ChevronLeft,
  CreditCard,
  Info,
  Loader2,
  Lock,
  MapPin,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { toast } from "@/lib/toast";
import {
  addressService,
  type SavedAddress,
} from "@/services/addressService";
import { getFileUrl } from "@/services/fileStoreService";
import { paymentService } from "@/services/paymentService";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import AuthModal from "@/components/AuthModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const FREE_SHIPPING_THRESHOLD = 2_000_000;
const SHIPPING_COST = 90_000;

interface ShippingForm {
  fullName: string;
  mobile: string;
  postalCode: string;
  city: string;
  address: string;
}

const emptyForm: ShippingForm = {
  fullName: "",
  mobile: "",
  postalCode: "",
  city: "",
  address: "",
};

// authStore hydrates synchronously from localStorage on the client.
function formFromUser(): ShippingForm {
  const user = useAuthStore.getState().user;
  if (!user) return emptyForm;

  const isPhone = /^09\d{9}$/.test(user.name);

  return {
    ...emptyForm,
    fullName: isPhone ? "" : user.name,
    mobile: isPhone ? user.name : "",
  };
}

function formFromAddress(address: SavedAddress): ShippingForm {
  const province = address.province?.trim() ?? "";
  const city = address.city?.trim() ?? "";

  return {
    fullName: address.recipientName ?? "",
    mobile: address.mobileNumber ?? "",
    postalCode: address.postalCode ?? "",
    city:
      province && city && province !== city
        ? `${province} / ${city}`
        : city || province,
    address: address.addressLine ?? "",
  };
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("fa-IR").format(price);
}

export default function CheckoutPage() {
  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const verifyOrder = useCartStore((state) => state.verifyOrder);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const [authDismissed, setAuthDismissed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState<ShippingForm>(formFromUser);
  const [accepted, setAccepted] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    null,
  );
  const formTouchedRef = useRef(false);

  // Load the signed-in user's previous addresses and preselect the default one.
  useEffect(() => {
    if (!isLoggedIn) return;

    let cancelled = false;

    addressService
      .getAddresses()
      .then((addresses) => {
        if (cancelled) return;

        setSavedAddresses(
          [...addresses].sort(
            (a, b) => Number(Boolean(b.isDefault)) - Number(Boolean(a.isDefault)),
          ),
        );

        const defaultAddress = addresses.find((address) => address.isDefault);
        if (!defaultAddress || formTouchedRef.current) return;

        setSelectedAddressId(defaultAddress.id);
        setForm(formFromAddress(defaultAddress));
      })
      .catch((error) => {
        if (!cancelled) console.error("addresses error:", error);
      });

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn]);

  const showAuthModal = hasHydrated && !isLoggedIn && !authDismissed;

  const prefillFromUser = () => {
    const user = useAuthStore.getState().user;
    if (!user) return;

    const isPhone = /^09\d{9}$/.test(user.name);

    setForm((current) => ({
      ...current,
      fullName: current.fullName || (isPhone ? "" : user.name),
      mobile: current.mobile || (isPhone ? user.name : ""),
    }));
  };

  const setField = (field: keyof ShippingForm, value: string) => {
    // Editing the fields detaches the form from the saved address it came from,
    // so submitting creates a new address instead of reusing the old one.
    formTouchedRef.current = true;
    setSelectedAddressId(null);
    setForm((current) => ({ ...current, [field]: value }));
  };

  const applySavedAddress = (address: SavedAddress) => {
    setSelectedAddressId(address.id);
    setForm(formFromAddress(address));
  };

  const startNewAddress = () => {
    formTouchedRef.current = true;
    setSelectedAddressId(null);
    setForm(formFromUser());
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isLoggedIn) {
      setAuthDismissed(false);
      toast.info("برای پرداخت ابتدا وارد حساب کاربری شوید");
      return;
    }
    if (!accepted) {
      toast.error("برای ادامه، قوانین و شرایط خرید را بپذیرید");
      return;
    }
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      // Only GET requests here: a stale id must not create a second order.
      const userId = useAuthStore.getState().user?.id;
      const orderId = await verifyOrder(userId ? Number(userId) : null);

      if (orderId == null) {
        throw new Error(
          "سفارش معتبری یافت نشد؛ لطفاً سبد خرید را دوباره بررسی کنید",
        );
      }

      // Attach the selected saved address, or save the form as a new one,
      // when the backend lets us edit this order. A failure here must not
      // block reaching the payment gateway.
      try {
        if (selectedAddressId != null) {
          await addressService.attachOrderShippingAddress(
            orderId,
            selectedAddressId,
          );
        } else {
          await addressService.saveOrderShippingAddress(orderId, form);
        }
      } catch (error) {
        console.error("shipping address error:", error);
        toast.warning(
          "نشانی روی سفارش ذخیره نشد، اما میتوانید پرداخت را ادامه دهید",
        );
      }

      const origin = window.location.origin;
      const { gatewayUrl } = await paymentService.preparePayment(
        orderId,
        `${origin}/checkout/success?orderId=${orderId}`,
        `${origin}/checkout/failed?orderId=${orderId}`,
      );

      window.location.assign(gatewayUrl);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "اتصال به درگاه پرداخت ناموفق بود",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const authModal = (
    <AuthModal
      open={showAuthModal}
      onClose={() => setAuthDismissed(true)}
      onSuccess={prefillFromUser}
    />
  );

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const shipping =
    subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = subtotal + shipping;

  if (!hasHydrated) {
    return (
      <main className="min-h-screen bg-[#fffafb] px-4 py-10" dir="rtl">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-8 w-72 rounded bg-rose-50" />
          <div className="mt-8 grid gap-7 lg:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              <div className="h-72 rounded-3xl bg-rose-50" />
              <div className="h-40 rounded-3xl bg-rose-50" />
            </div>
            <div className="h-96 rounded-3xl bg-rose-50" />
          </div>
        </div>
        {authModal}
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main
        className="flex min-h-[70vh] items-center justify-center bg-[#fffafb] px-4 py-16"
        dir="rtl"
      >
        <div className="max-w-lg text-center">
          <div className="mx-auto flex size-28 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <ShoppingBag className="size-12" />
          </div>
          <h1 className="mt-7 text-3xl font-black">سبد خریدت خالی است</h1>
          <p className="mt-3 leading-8 text-slate-500">
            قبل از تایید نهایی، باید محصولاتی را به سبد خرید اضافه کرده باشی.
          </p>
          <Button asChild className="mt-8 bg-rose-600 hover:bg-rose-700">
            <Link href="/products">مشاهده محصولات</Link>
          </Button>
        </div>
        {authModal}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffafb] px-4 py-8 text-slate-900" dir="rtl">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <Link href="/" className="hover:text-rose-600">
            خانه
          </Link>
          <ChevronLeft className="size-3" />
          <Link href="/cart" className="hover:text-rose-600">
            سبد خرید
          </Link>
          <ChevronLeft className="size-3" />
          <span className="font-bold text-rose-600">تایید نهایی</span>
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-3xl font-black">تایید نهایی سفارش</h1>
            <p className="mt-2 text-sm text-slate-500">
              اطلاعات ارسال و خلاصه سفارشت را بررسی کن.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700">
              <Check className="size-3.5" /> سبد خرید
            </span>
            <span className="h-px w-6 bg-slate-200" />
            <span className="rounded-full bg-rose-600 px-3 py-1.5 text-white">
              تایید نهایی
            </span>
            <span className="h-px w-6 bg-slate-200" />
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-400">
              پرداخت
            </span>
          </div>
        </div>

        {!isLoggedIn && hasHydrated && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <p className="font-bold">
              برای ادامه و پرداخت، باید وارد حساب کاربری شوید.
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => setAuthDismissed(false)}
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              ورود / ثبت نام
            </Button>
          </div>
        )}

        <div className="mt-8 grid items-start gap-7 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            <section className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-lg font-black">
                <MapPin className="size-5 text-rose-600" /> اطلاعات ارسال
              </h2>

              {isLoggedIn && savedAddresses.length > 0 && (
                <div className="mt-5 rounded-2xl border border-rose-100 bg-[#fffafb] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-extrabold">نشانی‌های قبلی</p>
                    {selectedAddressId !== null && (
                      <button
                        type="button"
                        onClick={startNewAddress}
                        className="text-xs font-bold text-rose-600 hover:underline"
                      >
                        ثبت نشانی جدید
                      </button>
                    )}
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {savedAddresses.map((address) => {
                      const isSelected = address.id === selectedAddressId;

                      return (
                        <button
                          key={address.id}
                          type="button"
                          onClick={() => applySavedAddress(address)}
                          aria-pressed={isSelected}
                          className={`rounded-2xl border p-4 text-right text-xs leading-6 transition ${
                            isSelected
                              ? "border-rose-500 bg-white shadow-sm"
                              : "border-rose-100 bg-white hover:border-rose-300"
                          }`}
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5">
                              <span className="font-extrabold text-slate-900">
                                {address.title || "نشانی"}
                              </span>
                              {address.isDefault && (
                                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                                  پیش‌فرض
                                </span>
                              )}
                            </span>
                            <span
                              className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                                isSelected
                                  ? "border-rose-600 bg-rose-600 text-white"
                                  : "border-slate-300 bg-white"
                              }`}
                            >
                              {isSelected && <Check className="size-3" />}
                            </span>
                          </span>
                          <span className="mt-2 block text-slate-600">
                            {[address.province, address.city]
                              .filter(Boolean)
                              .filter(
                                (part, index, parts) =>
                                  parts.indexOf(part) === index,
                              )
                              .join(" / ")}
                            {address.addressLine ? `، ${address.addressLine}` : ""}
                          </span>
                          <span className="mt-1 block text-slate-400">
                            {[address.recipientName, address.mobileNumber]
                              .filter(Boolean)
                              .join(" • ")}
                            {address.postalCode
                              ? ` • کد پستی ${address.postalCode}`
                              : ""}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <form
                id="checkout-form"
                onSubmit={handleSubmit}
                className="mt-6 grid gap-5 sm:grid-cols-2"
              >
                <div className="space-y-2">
                  <Label htmlFor="fullName">نام و نام خانوادگی</Label>
                  <Input
                    id="fullName"
                    autoComplete="name"
                    required
                    value={form.fullName}
                    onChange={(event) => setField("fullName", event.target.value)}
                    placeholder="مثال: علی احمدی"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mobile">شماره موبایل</Label>
                  <Input
                    id="mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    required
                    value={form.mobile}
                    onChange={(event) => setField("mobile", event.target.value)}
                    placeholder="۰۹xxxxxxxxx"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="postalCode">کد پستی</Label>
                  <Input
                    id="postalCode"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    required
                    value={form.postalCode}
                    onChange={(event) =>
                      setField("postalCode", event.target.value)
                    }
                    placeholder="۱۰ رقمی"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">استان / شهر</Label>
                  <Input
                    id="city"
                    autoComplete="address-level2"
                    required
                    value={form.city}
                    onChange={(event) => setField("city", event.target.value)}
                    placeholder="مثال: تهران / تهران"
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="address">آدرس کامل</Label>
                  <Textarea
                    id="address"
                    autoComplete="street-address"
                    required
                    rows={3}
                    value={form.address}
                    onChange={(event) => setField("address", event.target.value)}
                    placeholder="خیابان، کوچه، پلاک و واحد"
                  />
                </div>
              </form>
            </section>

            <section className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-lg font-black">
                <CreditCard className="size-5 text-rose-600" /> روش پرداخت
              </h2>
              <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
                <div className="flex items-center gap-3">
                  <span className="size-4 rounded-full border-4 border-rose-600 bg-white" />
                  <div>
                    <p className="text-sm font-extrabold">پرداخت آنلاین</p>
                    <p className="mt-1 text-xs text-slate-500">
                      پرداخت امن از طریق درگاه بانکی
                    </p>
                  </div>
                </div>
                <ShieldCheck className="size-6 text-rose-300" />
              </div>
              <p className="mt-3 text-xs leading-6 text-slate-500">
                بعد از تایید اطلاعات، به درگاه پرداخت هدایت میشوید.
              </p>
            </section>

            <label className="flex cursor-pointer items-start gap-3 rounded-3xl border border-rose-100 bg-white p-5 text-sm shadow-sm">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(event) => setAccepted(event.target.checked)}
                className="mt-0.5 size-4 accent-rose-600"
              />
              <span className="leading-6 text-slate-600">
                قوانین و شرایط خرید را مطالعه کردم و میپذیرم.
              </span>
            </label>
          </div>

          <aside className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm lg:sticky lg:top-32">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-black">خلاصه سفارش</h2>
              <Link
                href="/cart"
                className="text-xs font-bold text-rose-600 hover:underline"
              >
                ویرایش سبد
              </Link>
            </div>

            <div className="mt-5 max-h-72 space-y-3 overflow-y-auto border-b border-rose-100 pb-5">
              {items.map((item) => {
                const imageUrl = getFileUrl(item.image);

                return (
                  <div key={item.id} className="flex items-center gap-3">
                    <div
                      className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-[#fff5f7] bg-contain bg-center bg-no-repeat"
                      style={
                        imageUrl
                          ? { backgroundImage: `url("${imageUrl}")` }
                          : undefined
                      }
                    >
                      {!imageUrl && (
                        <ShoppingBag className="size-6 text-rose-200" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold">{item.name}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {formatPrice(item.quantity)} عدد
                      </p>
                    </div>
                    <strong className="text-xs">
                      {formatPrice(item.price * item.quantity)} تومان
                    </strong>
                  </div>
                );
              })}
            </div>

            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">قیمت کالاها</dt>
                <dd className="font-bold">{formatPrice(subtotal)} تومان</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">هزینه ارسال</dt>
                <dd className={shipping === 0 ? "font-bold text-emerald-600" : "font-bold"}>
                  {shipping === 0 ? "رایگان" : `${formatPrice(shipping)} تومان`}
                </dd>
              </div>
              <div className="flex items-end justify-between gap-4 border-t border-rose-100 pt-5">
                <dt className="font-extrabold">مبلغ قابل پرداخت</dt>
                <dd className="text-left">
                  <strong className="text-2xl font-black text-rose-600">
                    {formatPrice(total)}
                  </strong>
                  <span className="mr-1 text-xs text-slate-500">تومان</span>
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs leading-6 text-rose-800">
              <Info className="mt-0.5 size-4 shrink-0" />
              <p>
                با کلیک روی دکمه پرداخت، سفارشتان آماده و به درگاه امن بانکی
                هدایت میشوید.
              </p>
            </div>

            <Button
              type="submit"
              form="checkout-form"
              size="lg"
              disabled={!isLoggedIn || !accepted || isSubmitting}
              title={
                !isLoggedIn
                  ? "برای پرداخت ابتدا وارد شوید"
                  : !accepted
                    ? "برای ادامه، قوانین را بپذیرید"
                    : "پرداخت سفارش"
              }
              className="mt-5 h-12 w-full bg-rose-600 text-white hover:bg-rose-700"
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Lock className="size-4" />
              )}
              {isSubmitting ? "در حال اتصال به درگاه..." : "پرداخت سفارش"}
            </Button>

            <div className="mt-6 space-y-3 border-t border-rose-100 pt-5">
              {[
                [ShieldCheck, "پرداخت امن"],
                [PackageCheck, "بستهبندی مطمئن"],
                [Check, "تایید نهایی قبل از پرداخت"],
              ].map(([Icon, label]) => {
                const InfoIcon = Icon as typeof ShieldCheck;
                return (
                  <div key={label as string} className="flex items-center gap-3 text-xs text-slate-500">
                    <InfoIcon className="size-4 text-rose-600" /> {label as string}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </div>

      {authModal}
    </main>
  );
}
