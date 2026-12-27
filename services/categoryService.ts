import type {
  Category,
  CreateCategoryPayload,
} from "@/app/admin/categories/types";

export function extractCategories(response: unknown): Category[] {
  if (Array.isArray(response)) return response;
  if (!response || typeof response !== "object") return [];

  const result = response as {
    list?: Category[];
    data?: Category[] | { list?: Category[] };
  };

  if (Array.isArray(result.data)) return result.data;
  if (result.data && Array.isArray(result.data.list)) return result.data.list;
  if (Array.isArray(result.list)) return result.list;

  return [];
}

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
  updateCategory: async (id: number, category: CreateCategoryPayload) => {
    const response = await fetch(`/api/Category/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...category, id }),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },
};
