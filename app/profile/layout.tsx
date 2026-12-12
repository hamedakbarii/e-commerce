"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, LogOut, Package, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { accountService } from "@/services/accountService";
import { useAuthStore } from "@/store/authStore";
import { useAuthModalStore } from "@/store/authModalStore";

const navItems = [
  { href: "/profile", label: "حساب کاربری", icon: User },
  { href: "/profile/orders", label: "سفارش‌های من", icon: Package },
  { href: "/profile/favorites", label: "علاقه‌مندی‌ها", icon: Heart },
];

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { isLoggedIn, user, logout } = useAuthStore();
  const openAuthModal = useAuthModalStore((state) => state.openAuthModal);

  const handleLogout = async () => {
    try {
      await accountService.logout();
    } finally {
      logout();
      window.location.replace("/");
    }
  };

  useEffect(() => {
    if (!isLoggedIn) {
      openAuthModal({ returnTo: pathname });
    }
  }, [isLoggedIn, openAuthModal, pathname]);

  return (
    <main dir="rtl" className="min-h-screen bg-[#fffafb] text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs text-slate-400">آشاپ / حساب کاربری</p>
          <h1 className="mt-2 text-2xl font-black sm:text-3xl">پنل من</h1>
        </div>

        {isLoggedIn ? (
          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                  <User className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-extrabold">
                    {user?.name ?? "کاربر آشاپ"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {user?.role === "admin" ? "مدیر سایت" : "مشتری"}
                  </p>
                </div>
              </div>

              <nav className="mt-4 space-y-1">
                {navItems.map((item) => {
                  const isActive =
                    item.href === "/profile"
                      ? pathname === "/profile"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                        isActive
                          ? "bg-rose-50 text-rose-700"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <item.icon className="size-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-4 flex w-full items-center gap-2 rounded-xl border-t border-slate-100 px-3 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50"
              >
                <LogOut className="size-4" />
                خروج از حساب
              </button>
            </aside>

            <section className="min-w-0">{children}</section>
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <User className="mx-auto size-12 text-slate-200" />
            <h2 className="mt-4 text-xl font-black">
              برای ورود به پنل کاربری وارد شوید
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              با ورود به حساب می‌توانید اطلاعات، سفارش‌ها و علاقه‌مندی‌های خود را
              ببینید.
            </p>
            <Button
              type="button"
              onClick={() => openAuthModal({ returnTo: pathname })}
              className="mt-6 bg-rose-600 text-white hover:bg-rose-700"
            >
              ورود / ثبت‌نام
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
