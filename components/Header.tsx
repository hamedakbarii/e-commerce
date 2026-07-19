"use client";

import Link from "next/link";
import Logo from "./Logo";
import Searchbar from "./Searchbar";
import {
  FaCartShopping,
  FaUser,
  FaSignOutAlt,
  FaTachometerAlt,
} from "@/components/Icons";
import { Badge } from "./ui/badge";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { Button } from "./ui/button";
import { accountService } from "@/services/accountService";

const Header = () => {
  const getTotalItems = useCartStore((state) => state.getTotalItems);
  const { isLoggedIn, logout, isAdmin } = useAuthStore();
  const totalItems = getTotalItems();

  const handleLogout = async () => {
    try {
      await accountService.logout();
    } finally {
      logout();
      window.location.replace("/");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl" dir="rtl">
      <div className="w-full bg-blue-600 text-white">
        <div className="mx-auto flex min-h-9 max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-xs sm:justify-between sm:px-6 lg:px-8">
          <p className="font-bold">
            ارسال رایگان برای سفارش‌های بالای ۲ میلیون تومان
            <span className="hidden font-normal text-blue-100 sm:inline"> · فرصت ویژه این هفته</span>
          </p>
          <Link href="/products" className="hidden shrink-0 items-center gap-1 font-bold underline-offset-4 hover:underline sm:flex">
            مشاهده محصولات
            <span aria-hidden>←</span>
          </Link>
        </div>
      </div>
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 lg:flex">
          <Link href="/products" className="transition hover:text-blue-600">محصولات</Link>
          <Link href="/#categories" className="transition hover:text-blue-600">دسته‌بندی‌ها</Link>
          <Link href="/about-us" className="transition hover:text-blue-600">درباره ما</Link>
          <Link href="/contact-us" className="transition hover:text-blue-600">تماس با ما</Link>
        </nav>

        <div className="hidden min-w-0 max-w-sm flex-1 md:block">
          <Searchbar />
        </div>

        <div className="flex items-center gap-3 text-slate-700">
        {/* لینک ادمین (فقط برای ادمین‌ها) */}
        {isLoggedIn && isAdmin() && (
          <Link href="/admin" className="hover:text-primary">
            <FaTachometerAlt size={17} />
          </Link>
        )}

        {/* سبد خرید */}
        <div className="relative flex size-9 items-center justify-center rounded-xl bg-slate-100">
          <FaCartShopping size={16} />
          {totalItems > 0 && (
            <Badge className="absolute -right-2 -top-2 min-w-5 justify-center bg-red-500 px-1 text-[10px] text-white">
              {totalItems}
            </Badge>
          )}
        </div>

        {/* دکمه‌های کاربری */}
        {isLoggedIn ? (
          <div className="flex items-center gap-3">
            <Link href="/profile" className="flex size-9 items-center justify-center rounded-xl bg-slate-100 hover:text-blue-600">
              <FaUser size={16} />
            </Link>
            <button onClick={handleLogout} className="flex size-9 items-center justify-center rounded-xl bg-slate-100 hover:text-red-500" aria-label="خروج">
              <FaSignOutAlt size={16} />
            </button>
          </div>
        ) : (
          <Link href="/login">
            <Button variant="outline" size="sm">
              ورود
            </Button>
          </Link>
        )}
        </div>
      </div>
    </header>
  );
};

export default Header;
