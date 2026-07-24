import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export default function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="صفحه اصلی آشاپ">
      <span className="flex size-9 items-center justify-center rounded-xl bg-rose-600 text-white shadow-lg shadow-rose-600/20">
        <ShoppingBag className="size-5" />
      </span>
      <span className="text-xl font-black tracking-tight text-slate-900">آشاپ</span>
    </Link>
  );
}
