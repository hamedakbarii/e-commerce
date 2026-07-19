import type { Metadata } from "next";
import ProductsCatalog from "@/components/ProductsCatalog";

export const metadata: Metadata = {
  title: "محصولات",
  description:
    "مشاهده و خرید محصولات آشاپ با امکان جست‌وجو، فیلتر و مرتب‌سازی؛ همراه با ضمانت اصالت و ارسال سریع.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string | string[];
    q?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const category = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const query = Array.isArray(params.q) ? params.q[0] : params.q;

  return (
    <ProductsCatalog
      initialCategory={category ?? ""}
      initialQuery={query ?? ""}
    />
  );
}
