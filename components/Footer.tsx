import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Headphones,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { FaInstagram } from "@/components/Icons";
import Logo from "@/components/Logo";

const links = [
  {
    title: "دسترسی سریع",
    items: [
      ["خانه", "/"],
      ["همه محصولات", "/products"],
      ["سبد خرید", "/cart"],
      ["درباره ما", "/about-us"],
    ],
  },
  {
    title: "راهنمای مشتریان",
    items: [
      ["پرسش‌های متداول", "/contact-us"],
      ["روش‌های ارسال", "/contact-us"],
      ["شرایط بازگشت", "/contact-us"],
      ["قوانین خرید", "/contact-us"],
    ],
  },
];

const popularCategories = ["موبایل", "لپ‌تاپ", "مد و پوشاک", "زیبایی و سلامت", "خانه و زندگی"];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-rose-100 bg-white text-slate-700" dir="rtl">
      <div className="bg-[#2b1118] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-rose-600">
              <Headphones className="size-6" />
            </span>
            <div>
              <p className="text-xs font-bold text-rose-300">پشتیبانی و ارسال سریع</p>
              <h2 className="mt-1 text-xl font-black">با اطمینان خرید کنید</h2>
              <p className="mt-1 text-xs text-white/60">تضمین اصالت کالا و پاسخ‌گویی سریع تیم پشتیبانی</p>
            </div>
          </div>
          <Link href="/contact-us" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-bold transition hover:bg-rose-500">
            درخواست پشتیبانی <ArrowLeft className="size-4" />
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-5 max-w-md text-sm leading-8 text-slate-500">
              آشاپ، تجربه‌ای سریع، امن و خوشایند برای خرید آنلاین است. از انتخاب محصول تا تحویل سفارش، با ضمانت اصالت کالا در کنار شما هستیم.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                <BadgeCheck className="size-4" /> ضمانت اصالت
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                <PackageCheck className="size-4" /> ارسال سریع
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                <ShieldCheck className="size-4" /> پرداخت امن
              </span>
            </div>
          </div>

          {links.map((group) => (
            <div key={group.title}>
              <h2 className="flex items-center gap-2 font-black text-slate-900">
                <span className="h-5 w-1 rounded-full bg-rose-600" /> {group.title}
              </h2>
              <ul className="mt-5 space-y-3 text-sm text-slate-500">
                {group.items.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="inline-flex items-center gap-1 transition hover:translate-x-[-2px] hover:text-rose-600">
                      <ArrowLeft className="size-3" /> {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h2 className="flex items-center gap-2 font-black text-slate-900">
              <span className="h-5 w-1 rounded-full bg-rose-600" /> راه‌های ارتباطی
            </h2>
            <div className="mt-5 space-y-4 text-sm text-slate-500">
              <a href="tel:02112345678" className="flex items-center gap-3 transition hover:text-rose-600">
                <span className="flex size-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600"><Phone className="size-4" /></span>
                ۰۲۱-۱۲۳۴۵۶۷۸
              </a>
              <a href="mailto:support@ashop.ir" className="flex items-center gap-3 transition hover:text-rose-600">
                <span className="flex size-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600"><Mail className="size-4" /></span>
                support@ashop.ir
              </a>
              <p className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600"><MapPin className="size-4" /></span>
                تهران، ایران
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-rose-100 pt-6">
          <span className="ml-2 text-xs font-black text-slate-700">دسته‌بندی‌های محبوب:</span>
          {popularCategories.map((category) => (
            <Link
              href={`/products?category=${encodeURIComponent(category)}`}
              key={category}
              className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
            >
              {category}
            </Link>
          ))}
        </div>

        <div className="mt-7 flex flex-col gap-4 border-t border-rose-100 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} آشاپ؛ تمامی حقوق محفوظ است.</p>
          <a href="https://instagram.com" target="_blank" rel="noreferrer" className="flex items-center gap-2 transition hover:text-rose-600">
            <span className="flex size-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600"><FaInstagram className="size-4" /></span>
            اینستاگرام آشاپ
          </a>
        </div>
      </div>
    </footer>
  );
}
