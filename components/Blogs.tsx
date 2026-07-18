import Link from "next/link";
import { ArrowLeft, CalendarDays, Lightbulb, ShieldCheck, Sparkles } from "lucide-react";

const posts = [
  {
    title: "راهنمای انتخاب هوشمندانه کالای دیجیتال",
    description: "قبل از خرید، کدام مشخصات واقعاً مهم‌اند و چطور بهترین گزینه را پیدا کنیم؟",
    date: "۱۲ تیر ۱۴۰۵",
    icon: Lightbulb,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "چطور از اصالت کالا مطمئن شویم؟",
    description: "چند نشانه ساده و کاربردی برای تشخیص محصول معتبر و خریدی آسوده‌تر.",
    date: "۸ تیر ۱۴۰۵",
    icon: ShieldCheck,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "ترندهای محبوب خرید در تابستان",
    description: "نگاهی کوتاه به انتخاب‌هایی که این روزها بیشتر از همیشه محبوب شده‌اند.",
    date: "۳ تیر ۱۴۰۵",
    icon: Sparkles,
    color: "bg-violet-50 text-violet-600",
  },
];

export default function Blogs() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-24 pt-4 sm:px-6 lg:px-8" dir="rtl">
      <div className="mb-8">
        <span className="text-sm font-bold text-blue-600">مجله خرید</span>
        <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">برای یک انتخاب بهتر بخوانید</h2>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {posts.map((post) => (
          <article key={post.title} className="group rounded-3xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5">
            <div className={`flex size-12 items-center justify-center rounded-2xl ${post.color}`}>
              <post.icon className="size-6" />
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs text-slate-400">
              <CalendarDays className="size-4" /> {post.date}
            </div>
            <h3 className="mt-3 text-lg font-extrabold leading-8 text-slate-900">{post.title}</h3>
            <p className="mt-3 text-sm leading-7 text-slate-500">{post.description}</p>
            <Link href="#" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-blue-600">
              مطالعه مطلب <ArrowLeft className="size-4 transition group-hover:-translate-x-1" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
