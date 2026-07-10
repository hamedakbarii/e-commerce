import type { CreateProductPayload } from "@/app/admin/products/types";

async function getErrorMessage(response: Response) {
  const body = await response.json().catch(() => null);

  return body?.error || body?.message || "خطا در ارتباط با سرور";
}

export const productService = {
  getProducts: async () => {
    // حالا به جای API خارجی، به خودمون درخواست میدیم
    const response = await fetch("/api/product");

    if (!response.ok) {
      throw new Error("خطا در دریافت محصولات");
    }

    return response.json();
  },
  createProduct: async (product: CreateProductPayload) => {
    const response = await fetch("/api/product", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },
};
