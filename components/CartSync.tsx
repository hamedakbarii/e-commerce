"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";

export default function CartSync() {
  const initialize = useCartStore((state) => state.initialize);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!hasHydrated) return;

    const userId = user ? Number(user.id) : Number.NaN;

    void initialize(Number.isFinite(userId) ? userId : null);
  }, [hasHydrated, user, initialize]);

  return null;
}