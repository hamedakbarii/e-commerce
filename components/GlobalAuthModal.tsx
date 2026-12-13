"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthModal from "@/components/AuthModal";
import { useAuthModalStore } from "@/store/authModalStore";

function safeReturnTo(value?: string) {
  if (!value) return null;

  return value.startsWith("/") && !value.startsWith("//") ? value : null;
}

export default function GlobalAuthModal() {
  const router = useRouter();
  const isOpen = useAuthModalStore((state) => state.isOpen);
  const mode = useAuthModalStore((state) => state.mode);
  const returnTo = useAuthModalStore((state) => state.returnTo);
  const openAuthModal = useAuthModalStore((state) => state.openAuthModal);
  const closeAuthModal = useAuthModalStore((state) => state.closeAuthModal);

  // The server proxy redirects protected routes to `/?auth=required&returnTo=...`.
  // Open the modal and clean the query string so a refresh doesn't reopen it.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("auth") !== "required") return;

    openAuthModal({ returnTo: params.get("returnTo") ?? undefined });

    params.delete("auth");
    params.delete("returnTo");
    const search = params.toString();

    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`,
    );
  }, [openAuthModal]);

  const handleSuccess = () => {
    const target = safeReturnTo(returnTo);

    closeAuthModal();

    if (target) {
      router.push(target);
    }

    router.refresh();
  };

  return (
    <AuthModal
      key={`${isOpen ? "open" : "closed"}-${mode}`}
      open={isOpen}
      initialMode={mode}
      onClose={closeAuthModal}
      onSuccess={handleSuccess}
    />
  );
}
