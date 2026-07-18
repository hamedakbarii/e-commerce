import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { FaInstagram } from "@/components/Icons";
import Logo from "@/components/Logo";

const links = [
  { title: "فروشگاه", items: [["همه محصولات", "/products"], ["پرفروش‌ها", "/products"], ["تخفیف‌ها", "/products"]] },
  { title: "آشاپ", items: [["درباره ما", "/about-us"], ["تماس با ما", "/contact-us"], ["قوانین خرید", "#"]] },
  { title: "راهنمای مشتریان", items: [["روش‌های ارسال", "#"], ["شرایط بازگشت", "#"], ["پرسش‌های متداول", "#"]] },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-950 text-slate-300" dir="rtl">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="inline-flex rounded-xl bg-white px-3 py-2"><Logo /></div>
            <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">
              آشاپ، تجربه‌ای ساده و مطمئن برای خرید آنلاین؛ از انتخاب تا تحویل، کنار شما هستیم.
            </p>
            <div className="mt-6 space-y-3 text-sm text-slate-400">
              <p className="flex items-center gap-3"><Phone className="size-4 text-blue-400" /> ۰۲۱-۱۲۳۴۵۶۷۸</p>
              <p className="flex items-center gap-3"><Mail className="size-4 text-blue-400" /> support@ashop.ir</p>
              <p className="flex items-center gap-3"><MapPin className="size-4 text-blue-400" /> تهران، ایران</p>
            </div>
          </div>
          {links.map((group) => (
            <div key={group.title}>
              <h2 className="font-bold text-white">{group.title}</h2>
              <ul className="mt-5 space-y-3 text-sm text-slate-400">
                {group.items.map(([label, href]) => (
                  <li key={label}><Link href={href} className="transition hover:text-blue-400">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} آشاپ؛ تمامی حقوق محفوظ است.</p>
          <a href="https://instagram.com" target="_blank" rel="noreferrer" className="flex items-center gap-2 transition hover:text-white">
            <FaInstagram className="size-4" /> اینستاگرام آشاپ
          </a>
        </div>
      </div>
    </footer>
  );
}
