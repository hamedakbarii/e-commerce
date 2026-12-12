import { create } from "zustand";

export type AuthModalMode = "login" | "register";

interface OpenAuthModalOptions {
  mode?: AuthModalMode;
  returnTo?: string;
}

interface AuthModalStore {
  isOpen: boolean;
  mode: AuthModalMode;
  returnTo?: string;
  openAuthModal: (options?: OpenAuthModalOptions) => void;
  closeAuthModal: () => void;
}

export const useAuthModalStore = create<AuthModalStore>((set) => ({
  isOpen: false,
  mode: "login",
  returnTo: undefined,

  openAuthModal: (options) =>
    set({
      isOpen: true,
      mode: options?.mode ?? "login",
      returnTo: options?.returnTo,
    }),

  closeAuthModal: () => set({ isOpen: false }),
}));
