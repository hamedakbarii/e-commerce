"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { accountService } from "@/services/accountService";
import { useAuthStore } from "@/store/authStore";
import { loginSchema } from "./schema";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((state) => state.login);
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = loginSchema.safeParse({ userName, password });

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of validation.error.issues) {
        fieldErrors[String(issue.path[0])] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const result = await accountService.login(validation.data);
      login(result.user);
      toast.success("با موفقیت وارد شدید");

      const requestedPath = searchParams.get("returnTo");
      const safePath =
        requestedPath?.startsWith("/") && !requestedPath.startsWith("//")
          ? requestedPath
          : null;
      router.replace(
        safePath ?? (result.user.role === "admin" ? "/admin" : "/")
      );
      router.refresh();
    } catch (error) {
      setErrors({
        form: error instanceof Error ? error.message : "ورود ناموفق بود",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main
      className="flex min-h-[calc(100vh-73px)] items-center justify-center bg-gray-100 px-4 py-10"
      dir="rtl"
    >
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-2xl">
            ورود به حساب کاربری
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="userName">نام کاربری یا شماره موبایل</Label>
              <Input
                id="userName"
                autoComplete="username"
                value={userName}
                onChange={(event) => {
                  setUserName(event.target.value);
                  setErrors((current) => ({
                    ...current,
                    userName: "",
                    form: "",
                  }));
                }}
                aria-invalid={Boolean(errors.userName)}
              />
              {errors.userName && (
                <p className="text-xs text-red-600">{errors.userName}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">رمز عبور</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setErrors((current) => ({
                    ...current,
                    password: "",
                    form: "",
                  }));
                }}
                aria-invalid={Boolean(errors.password)}
              />
              {errors.password && (
                <p className="text-xs text-red-600">{errors.password}</p>
              )}
            </div>

            {errors.form && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {errors.form}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "در حال ورود..." : "ورود"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[calc(100vh-73px)] items-center justify-center bg-gray-100">
          <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
