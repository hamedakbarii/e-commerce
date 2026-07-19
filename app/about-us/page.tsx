import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  HeartHandshake,
  Headphones,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "درباره ما",
  description:
    "با داستان آشاپ، ارزش‌های ما و مسیری که برای ساختن یک تجربه خرید آنلاین مطمئن طی می‌کنیم آشنا شوید.",
};

const values = [
  {
    icon: ShieldCheck,
    title: "اعتماد، قبل از فروش",
    description:
      "شفافیت در معرفی، قیمت و شرایط خرید برای ما مهم‌تر از یک فروش کوتاه‌مدت است.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: BadgeCheck,
    title: "کیفیت بدون میان‌بر",
    description:
      "محصولات با دقت انتخاب می‌شوند تا کیفیت و اصالت، بخش جدانشدنی هر سفارش باشد.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: HeartHandshake,
    title: "همراهی واقعی",
    description:
      "از اولین پرسش تا پس از تحویل سفارش، تیم ما پاسخ‌گو و کنار مشتری باقی می‌ماند.",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: Sparkles,
    title: "بهبود همیشگی",
    description:
      "بازخورد مشتریان را می‌شنویم و هر روز تجربه ساده‌تر و بهتری می‌سازیم.",
    color: "bg-violet-50 text-violet-600",
  },
];

const journey = [
  {
    number: "۰۱",
    icon: Target,
    title: "انتخاب دقیق",
    description: "کالاهایی کاربردی و باکیفیت را از میان گزینه‌های متعدد انتخاب می‌کنیم.",
  },
  {
    number: "۰۲",
    icon: ShoppingBag,
    title: "خرید ساده",
    description: "اطلاعات روشن و مسیر کوتاه خرید، تصمیم‌گیری را برای شما آسان‌تر می‌کند.",
  },
  {
    number: "۰۳",
    icon: PackageCheck,
    title: "تحویل مطمئن",
    description: "سفارش با بسته‌بندی امن و امکان پیگیری، در سریع‌ترین زمان ارسال می‌شود.",
  },
  {
    number: "۰۴",
    icon: Headphones,
    title: "پشتیبانی ماندگار",
    description: "ارتباط ما با تحویل سفارش تمام نمی‌شود؛ برای پرسش‌ها همراهتان هستیم.",
  },
];

export default function AboutUsPage() {
  return (
    <main className="overflow-hidden bg-[#fafafa] text-slate-900" dir="rtl">
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-16 text-white shadow-2xl shadow-blue-950/15 sm:px-12 sm:py-20 lg:px-16 lg:py-24">
          <div className="absolute -left-24 -top-24 -z-10 size-80 rounded-full bg-blue-500/25 blur-3xl" />
          <div className="absolute -bottom-32 right-1/3 -z-10 size-96 rounded-full bg-violet-500/15 blur-3xl" />
          <div className="absolute inset-y-0 left-0 -z-10 hidden w-5/12 lg:block">
            <div className="absolute left-16 top-16 size-52 rotate-12 rounded-[3rem] border border-white/10 bg-white/5" />
            <div className="absolute bottom-14 left-48 size-36 -rotate-12 rounded-[2.5rem] bg-blue-500/20" />
            <ShoppingBag className="absolute bottom-24 left-28 size-24 text-blue-300/80" strokeWidth={1.3} />
          </div>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-blue-200 backdrop-blur">
              <Users className="size-4" /> داستان آشاپ
            </span>
            <h1 className="mt-7 text-4xl font-black leading-[1.3] sm:text-5xl lg:text-6xl">
              خرید آنلاین باید
              <span className="block text-blue-400">ساده، شفاف و قابل اعتماد باشد.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
              آشاپ با همین باور شکل گرفت؛ فروشگاهی که میان تنوع زیاد، انتخاب‌های
              بهتر را پیدا می‌کند و از لحظه تصمیم‌گیری تا تحویل سفارش کنار شما
              می‌ماند.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-4 sm:p-6">
          {[
            ["+۲۵۰۰", "کالای منتخب"],
            ["+۱۸ هزار", "مشتری همراه"],
            ["+۱۲۰", "برند معتبر"],
            ["۷ روز", "ضمانت بازگشت"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-2xl px-3 py-4 text-center">
              <strong className="block text-2xl font-black text-blue-600 sm:text-3xl">
                {value}
              </strong>
              <span className="mt-2 block text-xs text-slate-500 sm:text-sm">
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-8">
        <div>
          <span className="text-sm font-bold text-blue-600">چرا آشاپ؟</span>
          <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">
            ما فقط کالا نمی‌فروشیم؛
            <span className="block text-slate-500">انتخاب مطمئن‌تری می‌سازیم.</span>
          </h2>
          <div className="mt-7 space-y-5 text-sm leading-8 text-slate-600 sm:text-base">
            <p>
              تنوع زیاد همیشه به معنی انتخاب بهتر نیست. آشاپ ایجاد شد تا فاصله
              میان دیدن یک محصول و اطمینان از خرید آن را کمتر کند. به همین دلیل
              اطلاعات را واضح ارائه می‌کنیم، روی اصالت حساسیم و پاسخ‌گویی را جدی
              می‌گیریم.
            </p>
            <p>
              هدف ما ساختن رابطه‌ای بلندمدت با مشتریان است؛ رابطه‌ای که با اعتماد
              شروع می‌شود و با تجربه خوب خرید ادامه پیدا می‌کند.
            </p>
          </div>
          <Button asChild size="lg" className="mt-9 h-12 bg-blue-600 px-6 text-white hover:bg-blue-700">
            <Link href="/products">
              مشاهده محصولات <ArrowLeft />
            </Link>
          </Button>
        </div>

        <div className="relative min-h-[430px] overflow-hidden rounded-[2rem] bg-blue-600 p-7 text-white sm:p-10">
          <div className="absolute -left-16 -top-16 size-64 rounded-full border-[36px] border-white/10" />
          <div className="absolute -bottom-24 -right-16 size-72 rounded-full bg-blue-400/30 blur-2xl" />
          <div className="relative flex h-full min-h-[370px] flex-col justify-between">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
              <Target className="size-7" />
            </div>
            <blockquote className="max-w-lg text-2xl font-black leading-[1.8] sm:text-3xl">
              «می‌خواهیم وقتی نام آشاپ را می‌شنوید، قبل از هر چیز به یک خرید
              آسوده فکر کنید.»
            </blockquote>
            <div className="border-t border-white/20 pt-5">
              <p className="font-bold">تیم آشاپ</p>
              <p className="mt-1 text-sm text-blue-100">همراه انتخاب‌های روزمره شما</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-sm font-bold text-blue-600">آنچه برایمان مهم است</span>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">ارزش‌هایی که تصمیم‌های ما را می‌سازند</h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <article key={value.title} className="rounded-3xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5">
                <div className={`flex size-12 items-center justify-center rounded-2xl ${value.color}`}>
                  <value.icon className="size-6" />
                </div>
                <h3 className="mt-6 text-lg font-extrabold">{value.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">{value.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-bold text-blue-600">از انتخاب تا همراهی</span>
          <h2 className="mt-3 text-3xl font-black sm:text-4xl">تجربه‌ای که برای شما طراحی کرده‌ایم</h2>
        </div>
        <div className="relative mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="absolute left-[12%] right-[12%] top-10 hidden border-t-2 border-dashed border-blue-200 lg:block" />
          {journey.map((item) => (
            <article key={item.number} className="relative rounded-3xl border border-slate-200 bg-white p-6">
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
                  <item.icon className="size-6" />
                </div>
                <span className="text-3xl font-black text-slate-100">{item.number}</span>
              </div>
              <h3 className="mt-6 text-lg font-extrabold">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-500">{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-14 text-center text-white sm:px-12 sm:py-16">
          <div className="absolute left-1/2 top-0 size-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/25 blur-3xl" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-black sm:text-4xl">برای یک تجربه خرید بهتر آماده‌ای؟</h2>
            <p className="mt-4 leading-8 text-slate-400">
              محصولات منتخب آشاپ را ببین و با خیال آسوده انتخاب کن.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" className="h-12 bg-blue-600 px-6 text-white hover:bg-blue-700">
                <Link href="/products">شروع خرید <ArrowLeft /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 border-white/20 bg-white/5 px-6 text-white hover:bg-white/10 hover:text-white">
                <Link href="/contact-us">ارتباط با ما</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
