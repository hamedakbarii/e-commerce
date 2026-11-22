import type { Metadata } from "next";
import CheckoutPage from "@/components/CheckoutPage";

export const metadata: Metadata = {
  title: "تایید نهایی سفارش",
  description:
    "بررسی اطلاعات ارسال و خلاصه سفارش قبل از پرداخت در آشاپ.",
};

export default function Checkout() {
  return <CheckoutPage />;
}
