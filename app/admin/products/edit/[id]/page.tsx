"use client";

import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import ProductForm from "@/components/admin/ProductForm";
import { Button } from "@/components/ui/button";
import { useProduct } from "@/hooks/useProducts";
import { toProductFormValues } from "@/services/productService";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data, isLoading, error, refetch } = useProduct(id);

  if (!Number.isInteger(id) || id <= 0) {
    return (
      <div className="container mx-auto px-4 py-10" dir="rtl">
        <p className="text-sm text-red-600">شناسه محصول معتبر نیست.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center" dir="rtl">
        <div className="text-center text-slate-500">
          <Loader2 className="mx-auto size-8 animate-spin text-rose-600" />
          <p className="mt-3 text-sm">در حال دریافت اطلاعات محصول...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-96 items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-red-600">
            {error instanceof Error ? error.message : "محصول پیدا نشد"}
          </p>
          <Button variant="outline" className="mt-4" onClick={() => refetch()}>
            تلاش مجدد
          </Button>
        </div>
      </div>
    );
  }

  return (
    <ProductForm
      key={id}
      mode="edit"
      productId={id}
      initialValues={toProductFormValues(data)}
    />
  );
}
