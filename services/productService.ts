import type { CreateProductPayload } from "@/app/admin/products/types";

async function getErrorMessage(response: Response) {
  const body = await response.json().catch(() => null);

  return body?.error || body?.message || "خطا در ارتباط با سرور";
}

export const productService = {
  getProducts: async () => {
    const response = await fetch("/api/product");

    if (!response.ok) {
      throw new Error("خطا در دریافت محصولات");
    }

    return response.json();
  },
  getProduct: async (id: number) => {
    const response = await fetch(`/api/product/${id}`);

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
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
