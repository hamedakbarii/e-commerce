import type { Metadata } from "next";
import Link from "next/link";
import { RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "پرداخت ناموفق",
};

type Props = {
  searchParams: Promise<{
    Authority?: string | string[];
    Status?: string | string[];
    orderId?: string | string[];
  }>;
};

export default async function PaymentFailedPage({ searchParams }: Props) {
  const params = await searchParams;
  const status = typeof params.Status === "string" ? params.Status : "";
  const orderId = typeof params.orderId === "string" ? params.orderId : "";

  return (
    <main
      className="flex min-h-[70vh] items-center justify-center bg-[#fffafb] px-4 py-16"
      dir="rtl"
    >
      <div className="w-full max-w-lg rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <XCircle className="size-12" />
        </div>
        <h1 className="mt-6 text-2xl font-black">پرداخت تکمیل نشد</h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">
          پرداخت شما توسط درگاه تایید نشد یا عملیات لغو شد. سفارش شما روی سبد
          خرید باقی است و میتوانید دوباره تلاش کنید.
        </p>

        {(status || orderId) && (
          <dl className="mt-6 space-y-2 rounded-2xl bg-slate-50 p-4 text-right text-xs text-slate-500">
            {orderId && (
              <div className="flex justify-between gap-4">
                <dt>شماره سفارش</dt>
                <dd className="font-bold text-slate-700">{orderId}</dd>
              </div>
            )}
            {status && (
              <div className="flex justify-between gap-4">
                <dt>وضعیت درگاه</dt>
                <dd className="font-bold text-slate-700" dir="ltr">
                  {status}
                </dd>
              </div>
            )}
          </dl>
        )}

        <Button asChild className="mt-8 bg-rose-600 hover:bg-rose-700">
          <Link href="/checkout">
            <RotateCcw className="size-4" /> بازگشت به تایید سفارش
          </Link>
        </Button>
      </div>
    </main>
  );
}
