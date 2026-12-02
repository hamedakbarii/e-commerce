import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getFileUrl } from "@/services/fileStoreService";

interface LogoProps {
  title?: string;
  logoAddress?: string;
  className?: string;
}

export default function Logo({
  title = "آشاپ",
  logoAddress,
  className,
}: LogoProps) {
  const logoSrc = logoAddress ? getFileUrl(logoAddress) : "";

  return (
    <Link
      href="/"
      className={`flex shrink-0 items-center gap-2 ${className ?? ""}`.trim()}
      aria-label={`صفحه اصلی ${title}`}
    >
      {logoSrc ? (
        <span className="size-9 overflow-hidden rounded-xl shadow-lg shadow-rose-600/20">
          <img
            src={logoSrc}
            alt={title}
            className="size-full object-cover"
          />
        </span>
      ) : (
        <span className="flex size-9 items-center justify-center rounded-xl bg-rose-600 text-white shadow-lg shadow-rose-600/20">
          <ShoppingBag className="size-5" />
        </span>
      )}
      <span className="text-xl font-black tracking-tight text-slate-900">
        {title}
      </span>
    </Link>
  );
}
