"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useAuthModalStore } from "@/store/authModalStore";

interface RouteGuardProps {
  children: React.ReactNode;
}

export function RouteGuard({ children }: RouteGuardProps) {
  const { isLoggedIn, isAdmin } = useAuthStore();
  const openAuthModal = useAuthModalStore((state) => state.openAuthModal);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // مسیرهای ادمین
    if (pathname.startsWith("/admin")) {
      if (!isLoggedIn) {
        openAuthModal({ returnTo: pathname });
      } else if (!isAdmin()) {
        router.push("/profile"); // ادمین نیست -> بره پروفایل
      }
    }

    // مسیرهای پروفایل مشتری
    if (pathname.startsWith("/profile") && !isLoggedIn) {
      openAuthModal({ returnTo: pathname });
    }
  }, [pathname, isLoggedIn, isAdmin, router, openAuthModal]);

  return <>{children}</>;
}
