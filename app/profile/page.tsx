"use client";

import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, Phone, Save, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { profileService, type MyProfile } from "@/services/profileService";
import { useAuthStore } from "@/store/authStore";

function ProfileForm({ profile }: { profile: MyProfile }) {
  const queryClient = useQueryClient();
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);

  const mutation = useMutation({
    mutationFn: () =>
      profileService.updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      }),
    onSuccess: () => {
      toast.success("اطلاعات حساب به‌روز شد");
      queryClient.invalidateQueries({ queryKey: ["my-profile"] });
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : "به‌روزرسانی اطلاعات ناموفق بود",
      ),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-black">ویرایش اطلاعات</h2>
      <p className="mt-1 text-xs text-slate-400">
        نام و نام خانوادگی حساب خود را تغییر دهید.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="firstName">نام</Label>
          <Input
            id="firstName"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            placeholder="نام"
            autoComplete="given-name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">نام خانوادگی</Label>
          <Input
            id="lastName"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            placeholder="نام خانوادگی"
            autoComplete="family-name"
          />
        </div>
      </div>

      <Button
        type="submit"
        disabled={mutation.isPending}
        className="mt-5 bg-rose-600 text-white hover:bg-rose-700"
      >
        <Save className="size-4" />
        {mutation.isPending ? "در حال ذخیره..." : "ذخیره تغییرات"}
      </Button>
    </form>
  );
}

export default function ProfilePage() {
  const { isLoggedIn } = useAuthStore();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["my-profile"],
    queryFn: profileService.getProfile,
    enabled: isLoggedIn,
    retry: false,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black">حساب کاربری</h2>
        <p className="mt-1 text-sm text-slate-500">
          اطلاعات حساب و مشخصات تماس خود را ببینید.
        </p>
      </div>

      {isLoading ? (
        <div className="h-52 animate-pulse rounded-3xl bg-slate-100" />
      ) : error || !data ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-rose-600">
            {error instanceof Error
              ? error.message
              : "دریافت اطلاعات حساب ناموفق بود"}
          </p>
          <Button variant="outline" className="mt-4" onClick={() => refetch()}>
            تلاش دوباره
          </Button>
        </div>
      ) : (
        <>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <UserRound className="size-7" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-lg font-black">
                  {data.displayName || "کاربر آشاپ"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {data.isAdmin ? "مدیر سایت" : "مشتری آشاپ"}
                </p>
              </div>
            </div>

            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <dt className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Phone className="size-3.5" /> شماره موبایل
                </dt>
                <dd className="mt-2 text-sm font-bold">
                  {data.mobile || "ثبت نشده"}
                </dd>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <dt className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Mail className="size-3.5" /> ایمیل
                </dt>
                <dd className="mt-2 truncate text-sm font-bold">
                  {data.email || "ثبت نشده"}
                </dd>
              </div>
              {data.userName && (
                <div className="rounded-2xl bg-slate-50 p-4">
                  <dt className="flex items-center gap-1.5 text-xs text-slate-400">
                    <UserRound className="size-3.5" /> نام کاربری
                  </dt>
                  <dd className="mt-2 text-sm font-bold">{data.userName}</dd>
                </div>
              )}
              <div className="rounded-2xl bg-slate-50 p-4">
                <dt className="flex items-center gap-1.5 text-xs text-slate-400">
                  <ShieldCheck className="size-3.5" /> نوع حساب
                </dt>
                <dd className="mt-2 text-sm font-bold">
                  {data.isAdmin ? "مدیر سایت" : "کاربر عادی"}
                </dd>
              </div>
            </dl>
          </div>

          <ProfileForm
            key={`${data.id}-${data.firstName}-${data.lastName}`}
            profile={data}
          />
        </>
      )}
    </div>
  );
}
