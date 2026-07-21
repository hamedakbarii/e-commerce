import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetails from "@/components/ProductDetails";

export const metadata: Metadata = {
  title: "جزئیات محصول",
  description:
    "مشاهده اطلاعات، تصاویر، ویژگی‌ها و شرایط خرید محصول در فروشگاه آشاپ.",
};

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isInteger(productId) || productId <= 0) notFound();

  return <ProductDetails productId={productId} />;
}
