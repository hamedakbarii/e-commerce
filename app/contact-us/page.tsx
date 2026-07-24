import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  Clock3,
  Headphones,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "تماس با ما",
  description:
    "برای راهنمایی خرید، پیگیری سفارش و دریافت پشتیبانی با تیم آشاپ در ارتباط باشید.",
};

const contactMethods = [
  {
    icon: Phone,
    title: "تماس تلفنی",
    value: "۰۲۱-۱۲۳۴۵۶۷۸",
    description: "شنبه تا پنج‌شنبه، ۹ تا ۱۸",
    href: "tel:+982112345678",
    color: "bg-rose-50 text-rose-600",
  },
  {
    icon: Mail,
    title: "ایمیل پشتیبانی",
    value: "support@ashop.ir",
    description: "پاسخ‌گویی حداکثر تا یک روز کاری",
    href: "mailto:support@ashop.ir",
    color: "bg-violet-50 text-violet-600",
  },
  {
    icon: MessageCircle,
    title: "گفت‌وگوی آنلاین",
    value: "شروع گفت‌وگو",
    description: "پاسخ سریع در ساعات کاری",
    href: "mailto:support@ashop.ir?subject=درخواست گفت‌وگوی آنلاین",
    color: "bg-emerald-50 text-emerald-600",
  },
];

const questions = [
  {
    question: "چطور سفارش خودم را پیگیری کنم؟",
    answer:
      "پس از ثبت سفارش، کد پیگیری برای شما ارسال می‌شود. همچنین می‌توانید از طریق حساب کاربری یا تماس با پشتیبانی وضعیت سفارش را بررسی کنید.",
  },
  {
    question: "برای بازگشت کالا باید چه کاری انجام دهم؟",
    answer:
      "تا ۷ روز پس از تحویل، درخواست خود را با شماره سفارش برای پشتیبانی ارسال کنید تا شرایط کالا بررسی و مراحل بازگشت اعلام شود.",
  },
  {
    question: "پاسخ پیام‌ها چقدر زمان می‌برد؟",
    answer:
      "پیام‌های ثبت‌شده در ساعات کاری معمولاً همان روز و حداکثر تا یک روز کاری پاسخ داده می‌شوند.",
  },
];

export default function ContactUsPage() {
  return (
    <main className="overflow-hidden bg-[#fffafb] text-slate-900" dir="rtl">
      <section className="border-b border-rose-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-5 text-xs text-slate-400 sm:px-6 lg:px-8">
          <Link href="/" className="hover:text-rose-600">خانه</Link>
          <span className="mx-2">/</span>
          <span className="text-slate-600">تماس با ما</span>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-3xl border border-rose-100 bg-linear-to-l from-[#fff0f4] via-white to-[#fff8fa] px-6 py-14 shadow-sm sm:px-12 sm:py-20 lg:px-16">
          <div className="absolute -left-24 -top-24 -z-10 size-80 rounded-full bg-rose-200/45 blur-3xl" />
          <div className="absolute -bottom-32 right-1/3 -z-10 size-96 rounded-full bg-rose-100/70 blur-3xl" />
          <Send className="absolute bottom-10 left-12 hidden size-32 -rotate-12 text-rose-500/20 lg:block" strokeWidth={1} />

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-bold text-rose-600 shadow-sm">
              <Headphones className="size-4" /> ما اینجا هستیم
            </span>
            <h1 className="mt-7 text-4xl font-black leading-[1.35] text-slate-950 sm:text-5xl lg:text-6xl">
              حرف بزنیم؛
              <span className="block text-rose-600">پاسخ‌گویی بخشی از تجربه خرید است.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
              برای راهنمایی پیش از خرید، پیگیری سفارش یا هر پرسش دیگری با تیم آشاپ
              در ارتباط باشید. تلاش می‌کنیم سریع، دقیق و شفاف پاسخ بدهیم.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {contactMethods.map((method) => (
            <a
              key={method.title}
              href={method.href}
              className="group rounded-2xl border border-rose-100 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-rose-200 hover:shadow-xl hover:shadow-rose-950/5"
            >
              <div className={`flex size-12 items-center justify-center rounded-2xl ${method.color}`}>
                <method.icon className="size-6" />
              </div>
              <h2 className="mt-5 font-extrabold">{method.title}</h2>
              <p dir="ltr" className="mt-2 text-right font-bold text-rose-600">{method.value}</p>
              <p className="mt-2 text-xs text-slate-500">{method.description}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-20 sm:px-6 lg:grid-cols-[1.4fr_0.8fr] lg:gap-10 lg:px-8">
        <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-8">
            <span className="text-sm font-bold text-rose-600">ارسال پیام</span>
            <h2 className="mt-2 text-2xl font-black sm:text-3xl">چطور می‌توانیم کمک کنیم؟</h2>
            <p className="mt-3 text-sm leading-7 text-slate-500">
              فرم را تکمیل کنید تا پیام آماده‌شده از طریق ایمیل شما برای تیم پشتیبانی ارسال شود.
            </p>
          </div>
          <ContactForm />
        </div>

        <aside className="space-y-5">
          <div className="relative min-h-64 overflow-hidden rounded-3xl bg-linear-to-l from-rose-600 to-rose-700 p-7 text-white shadow-lg shadow-rose-950/10 sm:p-9">
            <div className="absolute -left-16 -top-16 size-56 rounded-full border-[32px] border-white/10" />
            <MapPin className="relative size-10" />
            <h2 className="relative mt-8 text-2xl font-black">دفتر آشاپ</h2>
            <p className="relative mt-4 max-w-xs text-sm leading-7 text-rose-100">
              تهران، میدان ونک، خیابان ملاصدرا، پلاک ۱۲۳
            </p>
            <a
              href="https://maps.google.com/?q=Vanak,Tehran"
              target="_blank"
              rel="noreferrer"
              className="relative mt-7 inline-flex items-center gap-2 text-sm font-bold"
            >
              مشاهده روی نقشه <ArrowLeft className="size-4" />
            </a>
          </div>

          <div className="rounded-3xl border border-rose-100 bg-white p-7">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <Clock3 className="size-5" />
              </div>
              <h2 className="font-extrabold">ساعات پاسخ‌گویی</h2>
            </div>
            <dl className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-4">
                <dt className="text-slate-500">شنبه تا چهارشنبه</dt>
                <dd className="font-bold">۹ تا ۱۸</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-4">
                <dt className="text-slate-500">پنج‌شنبه</dt>
                <dd className="font-bold">۹ تا ۱۴</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">جمعه و تعطیلات</dt>
                <dd className="font-bold text-red-500">تعطیل</dd>
              </div>
            </dl>
          </div>
        </aside>
      </section>

      <section className="border-t border-rose-100 bg-white py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-sm font-bold text-rose-600">پاسخ سریع</span>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">پرسش‌های پرتکرار</h2>
            <p className="mt-4 text-sm leading-7 text-slate-500">
              شاید پاسخ پرسش شما همین‌جا باشد.
            </p>
          </div>
          <div className="mt-10 space-y-3">
            {questions.map((item) => (
              <details key={item.question} className="group rounded-2xl border border-rose-100 bg-[#fffafb] p-5 open:border-rose-200 open:bg-white open:shadow-lg open:shadow-rose-950/5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold marker:hidden">
                  {item.question}
                  <ChevronDown className="size-5 shrink-0 text-slate-400 transition group-open:rotate-180" />
                </summary>
                <p className="mt-4 border-t border-slate-100 pt-4 text-sm leading-7 text-slate-500">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-slate-500">
            هنوز پاسختان را پیدا نکردید؟{" "}
            <Link href="mailto:support@ashop.ir" className="font-bold text-rose-600">
              برای ما ایمیل بزنید
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
