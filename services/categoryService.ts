import type { CreateCategoryPayload } from "@/app/admin/categories/types";

async function getErrorMessage(response: Response) {
  const body = await response.json().catch(() => null);

  return body?.error || body?.message || "خطا در ارتباط با سرور";
}

export const categoryService = {
  getCategories: async () => {
    const response = await fetch("/api/Category");

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },
  createCategory: async (category: CreateCategoryPayload) => {
    const response = await fetch("/api/Category", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(category),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },
};
