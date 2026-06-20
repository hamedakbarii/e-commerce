"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

interface RouteGuardProps {
  children: React.ReactNode;
}

export function RouteGuard({ children }: RouteGuardProps) {
  const { isLoggedIn, isAdmin, user } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // مسیرهای ادمین
    if (pathname.startsWith("/admin")) {
      if (!isLoggedIn) {
        router.push("/login");
      } else if (!isAdmin()) {
        router.push("/profile"); // ادمین نیست -> بره پروفایل
      }
    }

    // مسیرهای پروفایل مشتری
    if (pathname.startsWith("/profile") && !isLoggedIn) {
      router.push("/login");
    }
  }, [pathname, isLoggedIn, isAdmin, router]);

  return <>{children}</>;
}
