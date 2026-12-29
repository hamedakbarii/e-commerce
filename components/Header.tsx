"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  Gift,
  Heart,
  Home,
  Menu,
  Package,
  Shirt,
  Smartphone,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import Logo from "./Logo";
import Searchbar from "./Searchbar";
import {
  FaBox,
  FaCartShopping,
  FaHeart,
  FaUser,
  FaSignOutAlt,
  FaTachometerAlt,
} from "@/components/Icons";
import { Badge } from "./ui/badge";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { useAuthModalStore } from "@/store/authModalStore";
import { Button } from "./ui/button";
import { accountService } from "@/services/accountService";
import { useBanners } from "@/hooks/useBanners";
import { useMegaMenu } from "@/hooks/useMegaMenu";
import { useGeneralSettings } from "@/hooks/useGeneralSettings";
import { getFileUrl } from "@/services/fileStoreService";
import {
  isBannerVisibleNow,
  sortBannersByOrder,
} from "@/services/bannerService";
import {
  resolveSiteLogo,
  resolveSiteTitle,
} from "@/services/settingsService";

const fallbackMegaMenuGroups = [
  {
    title: "کالای دیجیتال",
    icon: Smartphone,
    items: ["موبایل", "لپ‌تاپ", "هدفون و هندزفری", "اسپیکر", "ساعت هوشمند"],
  },
  {
    title: "مد و پوشاک",
    icon: Shirt,
    items: ["پوشاک زنانه", "پوشاک مردانه", "کفش", "کیف", "ساعت و اکسسوری"],
  },
  {
    title: "خانه و زندگی",
    icon: Home,
    items: ["لوازم خانه", "آشپزخانه", "دکوراسیون", "نظافت", "ابزار کاربردی"],
  },
  {
    title: "زیبایی و سلامت",
    icon: Sparkles,
    items: ["مراقبت پوست", "مراقبت مو", "عطر و ادکلن", "آرایشی", "بهداشت شخصی"],
  },
];

const megaMenuIcons: Record<string, typeof Smartphone> = {
  digital: Smartphone,
  fashion: Shirt,
  "home-lifestyle": Home,
  "beauty-health": Sparkles,
};

const navLinks = [
  { label: "خانه", href: "/", icon: Home },
  { label: "پیشنهادهای ویژه", href: "/products?sort=popular", icon: Zap },
  { label: "پرفروش‌ترین‌ها", href: "/products?sort=best-selling", icon: Heart },
  { label: "مقالات", href: "/articles" },
  { label: "درباره ما", href: "/about-us" },
  { label: "تماس با ما", href: "/contact-us" },
];

const categoryHref = (category: string) =>
  `/products?category=${encodeURIComponent(category)}`;

const Header = () => {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const totalItems = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0),
  );
  const { isLoggedIn, user, logout, isAdmin } = useAuthStore();
  const openAuthModal = useAuthModalStore((state) => state.openAuthModal);

  useEffect(() => {
    if (!profileMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!profileMenuRef.current?.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileMenuOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileMenuOpen]);
  const { data: topBarBanners } = useBanners({
    Type: 1,
    PageNumber: 1,
    PageSize: 50,
  });
  const topBarBanner = useMemo(
    () =>
      sortBannersByOrder(
        (topBarBanners ?? []).filter((banner) => isBannerVisibleNow(banner)),
      )[0],
    [topBarBanners],
  );
  const { data: megaMenu } = useMegaMenu();
  const { data: generalSettings } = useGeneralSettings();
  const siteTitle = resolveSiteTitle(generalSettings);
  const siteLogo = resolveSiteLogo(generalSettings);
  const megaMenuGroups = megaMenu?.length
    ? megaMenu.map((group) => ({
        title: group.title,
        icon: megaMenuIcons[group.urlName] ?? Package,
        items: group.children.map((child) => child.title),
      }))
    : fallbackMegaMenuGroups;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return null;
  }

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileCategoriesOpen(false);
  };

  const handleLogout = async () => {
    try {
      await accountService.logout();
    } finally {
      logout();
      window.location.replace("/");
    }
  };

  return (
    <header
      className="sticky top-0 z-40 border-b border-rose-100 bg-white"
      dir="rtl"
    >
      <div className="w-full bg-rose-600 text-white">
        {topBarBanner ? (
          <div className="relative h-14 w-full overflow-hidden bg-rose-600 sm:h-16 md:h-[72px]">
            {topBarBanner.url ? (
              <Link href={topBarBanner.url} className="absolute inset-0">
                <Image
                  src={getFileUrl(topBarBanner.image)}
                  alt={topBarBanner.title || "بنر تاپ بار"}
                  fill
                  priority
                  unoptimized
                  sizes="100vw"
                  className="object-cover"
                />
              </Link>
            ) : (
              <Image
                src={getFileUrl(topBarBanner.image)}
                alt={topBarBanner.title || "بنر تاپ بار"}
                fill
                priority
                unoptimized
                sizes="100vw"
                className="object-cover"
              />
            )}
          </div>
        ) : (
          <div className="mx-auto flex min-h-8 max-w-7xl items-center justify-center gap-2 px-4 py-1.5 text-center text-xs sm:justify-between sm:px-6 lg:px-8">
            <p className="font-bold">
              ارسال رایگان برای سفارش‌های بالای ۲ میلیون تومان
              <span className="hidden font-normal text-rose-100 sm:inline">
                {" "}
                · فرصت ویژه این هفته
              </span>
            </p>
            <Link
              href="/products"
              className="hidden shrink-0 items-center gap-1 font-bold underline-offset-4 hover:underline sm:flex"
            >
              مشاهده محصولات <span aria-hidden>←</span>
            </Link>
          </div>
        )}
      </div>

      <div className="mx-auto flex h-[74px] max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((current) => !current)}
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-rose-100 text-slate-700 lg:hidden"
          aria-label={mobileMenuOpen ? "بستن منو" : "باز کردن منو"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <X className="size-5" />
          ) : (
            <Menu className="size-5" />
          )}
        </button>

        <Logo title={siteTitle} logoAddress={siteLogo} />

        <div className="mx-auto hidden min-w-0 max-w-2xl flex-1 md:block">
          <Searchbar />
        </div>

        <div className="mr-auto flex items-center gap-2 text-slate-700">
          {isLoggedIn && isAdmin() && (
            <Link
              href="/admin"
              className="flex size-10 items-center justify-center rounded-xl border border-slate-100 hover:text-rose-600"
              aria-label="پنل مدیریت"
            >
              <FaTachometerAlt size={17} />
            </Link>
          )}
          <Link
            href="/cart"
            className="relative flex size-10 items-center justify-center rounded-xl border border-slate-100 transition hover:border-rose-100 hover:bg-rose-50 hover:text-rose-600"
            aria-label="سبد خرید"
          >
            <FaCartShopping size={17} />
            {totalItems > 0 && (
              <Badge className="absolute -right-1.5 -top-1.5 min-w-5 justify-center bg-rose-600 px-1 text-[10px] text-white">
                {totalItems}
              </Badge>
            )}
          </Link>
          {isLoggedIn ? (
            <>
              <div ref={profileMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((current) => !current)}
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen}
                  aria-label="منوی حساب کاربری"
                  className={`flex size-10 items-center justify-center rounded-xl border transition ${profileMenuOpen ? "border-rose-200 bg-rose-50 text-rose-600" : "border-slate-100 hover:bg-rose-50 hover:text-rose-600"}`}
                >
                  <FaUser size={16} />
                </button>

                {profileMenuOpen && (
                  <div
                    role="menu"
                    className="absolute left-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-rose-100 bg-white p-2 shadow-2xl shadow-slate-900/10"
                  >
                    <div className="border-b border-slate-100 px-3 pb-3 pt-2">
                      <p className="text-[11px] text-slate-400">خوش آمدید</p>
                      <p className="mt-1 truncate text-sm font-extrabold text-slate-900">
                        {user?.name ?? "کاربر آشاپ"}
                      </p>
                    </div>

                    <Link
                      href="/profile"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
                    >
                      <FaUser size={14} className="text-rose-500" /> حساب کاربری
                    </Link>
                    <Link
                      href="/profile/orders"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
                    >
                      <FaBox size={14} className="text-rose-500" /> سفارش‌های من
                    </Link>
                    <Link
                      href="/profile/favorites"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
                    >
                      <FaHeart size={14} className="text-rose-500" />{" "}
                      علاقه‌مندی‌ها
                    </Link>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="cursor-pointer mt-1 flex w-full items-center gap-2 rounded-xl border-t border-slate-100 px-3 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50"
                    >
                      <FaSignOutAlt size={14} /> خروج از حساب
                    </button>
                  </div>
                )}
              </div>
              {/* <button onClick={handleLogout} className="hidden size-10 items-center justify-center rounded-xl border border-slate-100 hover:text-red-500 sm:flex" aria-label="خروج">
                <FaSignOutAlt size={16} />
              </button> */}
            </>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => openAuthModal()}
              className="h-10 border-rose-100 px-4 hover:bg-rose-50 hover:text-rose-600"
            >
              ورود / ثبت‌نام
            </Button>
          )}
        </div>
      </div>

      <div className="hidden border-t border-slate-100 lg:block">
        <div className="mx-auto flex h-13 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <div className="group/mega relative h-full">
            <button
              type="button"
              className="flex h-full min-w-44 items-center gap-2 border-l border-slate-100 pl-6 text-sm font-black text-slate-900"
              aria-haspopup="true"
            >
              <Menu className="size-5 text-rose-600" />
              دسته‌بندی کالا
              <ChevronDown className="mr-auto size-4 text-slate-400 transition group-hover/mega:rotate-180 group-focus-within/mega:rotate-180" />
            </button>

            <div className="invisible absolute right-0 top-full z-50 w-[850px] translate-y-2 rounded-b-3xl border border-rose-100 bg-white p-7 opacity-0 shadow-2xl shadow-slate-900/10 transition duration-200 group-hover/mega:visible group-hover/mega:translate-y-0 group-hover/mega:opacity-100 group-focus-within/mega:visible group-focus-within/mega:translate-y-0 group-focus-within/mega:opacity-100">
              <div className="grid grid-cols-4 gap-7">
                {megaMenuGroups.map((group) => (
                  <div key={group.title}>
                    <Link
                      href={categoryHref(group.title)}
                      className="mb-4 flex items-center gap-2 border-b border-rose-100 pb-3 font-black text-slate-900 hover:text-rose-600"
                    >
                      <span className="flex size-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                        <group.icon className="size-4" />
                      </span>
                      {group.title}
                    </Link>
                    <ul className="space-y-3">
                      {group.items.map((item) => (
                        <li key={item}>
                          <Link
                            href={categoryHref(item)}
                            className="flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:translate-x-[-2px] hover:text-rose-600"
                          >
                            <ChevronLeft className="size-3" /> {item}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <Link
                href="/products"
                className="mt-7 flex items-center justify-between rounded-2xl bg-linear-to-l from-rose-600 to-rose-700 px-5 py-4 text-white"
              >
                <span>
                  <strong className="block text-sm">همه محصولات آشاپ</strong>
                  <small className="mt-1 block text-rose-100">
                    مشاهده کامل دسته‌بندی‌ها و تازه‌ترین کالاها
                  </small>
                </span>
                <Gift className="size-8 text-white/60" />
              </Link>
            </div>
          </div>

          <nav className="flex h-full items-center gap-6 pr-6 text-xs font-bold text-slate-600">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex h-full items-center gap-1.5 transition hover:text-rose-600"
              >
                {item.icon && <item.icon className="size-4 text-slate-400" />}
                {item.label}
              </Link>
            ))}
          </nav>
          <a
            href="tel:02112345678"
            className="mr-auto rounded-lg bg-rose-600 px-3 py-2 text-xs font-bold text-white"
          >
            پشتیبانی تلفنی
          </a>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-rose-100 bg-white px-4 pb-5 pt-4 shadow-xl lg:hidden">
          <div className="mb-4 md:hidden">
            <Searchbar />
          </div>
          <button
            type="button"
            onClick={() => setMobileCategoriesOpen((current) => !current)}
            className="flex w-full items-center justify-between rounded-xl bg-rose-50 px-4 py-3 text-sm font-black text-rose-700"
            aria-expanded={mobileCategoriesOpen}
          >
            <span className="flex items-center gap-2">
              <Menu className="size-4" /> دسته‌بندی کالا
            </span>
            <ChevronDown
              className={`size-4 transition ${mobileCategoriesOpen ? "rotate-180" : ""}`}
            />
          </button>
          {mobileCategoriesOpen && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {megaMenuGroups
                .flatMap((group) => group.items.slice(0, 3))
                .map((item) => (
                  <Link
                    onClick={closeMobileMenu}
                    key={item}
                    href={categoryHref(item)}
                    className="rounded-xl border border-slate-100 px-3 py-2.5 text-xs text-slate-600"
                  >
                    {item}
                  </Link>
                ))}
            </div>
          )}
          <nav className="mt-3 grid grid-cols-2 gap-2">
            {navLinks.map((item) => (
              <Link
                onClick={closeMobileMenu}
                key={item.label}
                href={item.href}
                className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-600"
              >
                {item.icon && <item.icon className="size-4" />}
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
