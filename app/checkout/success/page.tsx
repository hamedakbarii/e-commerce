import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "بازگشت از درگاه پرداخت",
};

type Props = {
  searchParams: Promise<{
    Authority?: string | string[];
    orderId?: string | string[];
  }>;
};

export default async function PaymentSuccessPage({ searchParams }: Props) {
  const params = await searchParams;
  const authority =
    typeof params.Authority === "string" ? params.Authority : "";
  const orderId = typeof params.orderId === "string" ? params.orderId : "";

  return (
    <main
      className="flex min-h-[70vh] items-center justify-center bg-[#fffafb] px-4 py-16"
      dir="rtl"
    >
      <div className="w-full max-w-lg rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="size-12" />
        </div>
        <h1 className="mt-6 text-2xl font-black">بازگشت از درگاه پرداخت</h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">
          درخواست پرداخت شما به درگاه ارسال شد و با موفقیت بازگشت. نتیجه نهایی
          تراکنش توسط درگاه و سیستم مالی بررسی میشود.
        </p>

        {(authority || orderId) && (
          <dl className="mt-6 space-y-2 rounded-2xl bg-slate-50 p-4 text-right text-xs text-slate-500">
            {orderId && (
              <div className="flex justify-between gap-4">
                <dt>شماره سفارش</dt>
                <dd className="font-bold text-slate-700">{orderId}</dd>
              </div>
            )}
            {authority && (
              <div className="flex justify-between gap-4">
                <dt>کد پیگیری پرداخت</dt>
                <dd className="font-bold text-slate-700" dir="ltr">
                  {authority}
                </dd>
              </div>
            )}
          </dl>
        )}

        <Button asChild className="mt-8 bg-rose-600 hover:bg-rose-700">
          <Link href="/products">
            <PackageCheck className="size-4" /> ادامه خرید
          </Link>
        </Button>
      </div>
    </main>
  );
}
