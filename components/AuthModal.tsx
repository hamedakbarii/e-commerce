"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import { toast } from "sonner";
import { accountService } from "@/services/accountService";
import { useAuthStore } from "@/store/authStore";
import { loginSchema } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialMode?: Mode;
}

type Mode = "login" | "register";

export default function AuthModal({
  open,
  onClose,
  onSuccess,
  initialMode = "login",
}: AuthModalProps) {
  const login = useAuthStore((state) => state.login);
  const [mode, setMode] = useState<Mode>(initialMode);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginForm, setLoginForm] = useState({ userName: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    firstName: "",
    lastName: "",
    mobile: "",
    password: "",
  });

  useEffect(() => {
    if (!open) return;

    setMode(initialMode);
    setError("");
  }, [open, initialMode]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError("");
  };

  const handleSuccess = () => {
    toast.success(
      mode === "login" ? "با موفقیت وارد شدید" : "حساب کاربری شما ساخته شد",
    );
    onSuccess?.();
    onClose();
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validation = loginSchema.safeParse(loginForm);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? "اطلاعات ورود معتبر نیست");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const result = await accountService.login(validation.data);
      login(result.user);
      handleSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ورود ناموفق بود");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!/^09\d{9}$/.test(registerForm.mobile)) {
      setError("شماره موبایل معتبر نیست");
      return;
    }
    if (registerForm.password.length < 6) {
      setError("رمز عبور باید حداقل ۶ کاراکتر باشد");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      await accountService.register(registerForm);
      const result = await accountService.login({
        userName: registerForm.mobile,
        password: registerForm.password,
      });
      login(result.user);
      handleSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ثبت نام ناموفق بود");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next && !isSubmitting) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm" />
        <Dialog.Content
          dir="rtl"
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white p-6 shadow-2xl outline-none"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-xl font-black text-slate-900">
                {mode === "login" ? "ورود به حساب کاربری" : "ایجاد حساب کاربری"}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-xs leading-6 text-slate-500">
                {mode === "login"
                  ? "برای ادامه و تکمیل سفارش وارد شوید."
                  : "پس از ثبت نام، سبد خریدتان به حساب شما متصل میشود."}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="بستن"
                disabled={isSubmitting}
                className="flex size-8 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X className="size-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`rounded-lg py-2 text-sm font-bold transition ${
                mode === "login"
                  ? "bg-white text-rose-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              ورود
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`rounded-lg py-2 text-sm font-bold transition ${
                mode === "register"
                  ? "bg-white text-rose-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              ثبت نام
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700"
            >
              {error}
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="modal-login-username">
                  نام کاربری یا شماره موبایل
                </Label>
                <Input
                  id="modal-login-username"
                  autoComplete="username"
                  required
                  value={loginForm.userName}
                  onChange={(event) =>
                    setLoginForm((current) => ({
                      ...current,
                      userName: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="modal-login-password">رمز عبور</Label>
                <Input
                  id="modal-login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={loginForm.password}
                  onChange={(event) =>
                    setLoginForm((current) => ({
                      ...current,
                      password: event.target.value,
                    }))
                  }
                />
              </div>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-11 w-full bg-rose-600 text-white hover:bg-rose-700"
              >
                {isSubmitting ? "در حال ورود..." : "ورود"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="modal-register-firstname">نام</Label>
                  <Input
                    id="modal-register-firstname"
                    autoComplete="given-name"
                    value={registerForm.firstName}
                    onChange={(event) =>
                      setRegisterForm((current) => ({
                        ...current,
                        firstName: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="modal-register-lastname">نام خانوادگی</Label>
                  <Input
                    id="modal-register-lastname"
                    autoComplete="family-name"
                    value={registerForm.lastName}
                    onChange={(event) =>
                      setRegisterForm((current) => ({
                        ...current,
                        lastName: event.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="modal-register-mobile">شماره موبایل</Label>
                <Input
                  id="modal-register-mobile"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  required
                  value={registerForm.mobile}
                  onChange={(event) =>
                    setRegisterForm((current) => ({
                      ...current,
                      mobile: event.target.value,
                    }))
                  }
                  placeholder="۰۹xxxxxxxxx"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="modal-register-password">رمز عبور</Label>
                <Input
                  id="modal-register-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={registerForm.password}
                  onChange={(event) =>
                    setRegisterForm((current) => ({
                      ...current,
                      password: event.target.value,
                    }))
                  }
                  placeholder="حداقل ۶ کاراکتر"
                />
              </div>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-11 w-full bg-rose-600 text-white hover:bg-rose-700"
              >
                {isSubmitting ? "در حال ثبت نام..." : "ثبت نام"}
              </Button>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
