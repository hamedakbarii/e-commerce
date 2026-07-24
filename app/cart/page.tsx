import type { Metadata } from "next";
import CartPage from "@/components/CartPage";

export const metadata: Metadata = {
  title: "سبد خرید",
  description: "مشاهده و مدیریت محصولات انتخاب‌شده در سبد خرید آشاپ.",
};

export default function Cart() {
  return <CartPage />;
}
