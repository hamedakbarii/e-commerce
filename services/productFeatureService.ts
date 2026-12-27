import type {
  ProductFeature,
  ProductFeatureFormValues,
} from "@/app/admin/product-features/types";

interface ProductFeatureListParams {
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
}

export function extractProductFeatures(response: unknown): ProductFeature[] {
  if (Array.isArray(response)) return response as ProductFeature[];
  if (!response || typeof response !== "object") return [];

  const result = response as {
    data?: ProductFeature[] | { list?: ProductFeature[] };
    list?: ProductFeature[];
  };

  if (Array.isArray(result.data)) return result.data;
  if (result.data && Array.isArray(result.data.list)) return result.data.list;
  if (Array.isArray(result.list)) return result.list;

  return [];
}

function buildQuery(params?: ProductFeatureListParams) {
  if (!params) return "";

  const searchParams = new URLSearchParams();

  if (params.Q) searchParams.set("Q", params.Q);
  if (params.PageNumber) {
    searchParams.set("PageNumber", String(params.PageNumber));
  }
  if (params.PageSize) {
    searchParams.set("PageSize", String(params.PageSize));
  }

  const query = searchParams.toString();

  return query ? `?${query}` : "";
}

async function getErrorMessage(response: Response) {
  const body = await response.json().catch(() => null);

  return body?.error || body?.message || "خطا در ارتباط با سرور";
}

export const productFeatureService = {
  getProductFeatures: async (params?: ProductFeatureListParams) => {
    const response = await fetch(`/api/ProductFeatures${buildQuery(params)}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },

  getProductFeatureOptions: async (params?: ProductFeatureListParams) => {
    const response = await fetch(
      `/api/ProductFeatures/SelectList${buildQuery(params)}`,
      { cache: "no-store" },
    );

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },

  getProductFeature: async (id: number) => {
    const response = await fetch(`/api/ProductFeatures/${id}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },

  createProductFeature: async (payload: ProductFeatureFormValues) => {
    const response = await fetch("/api/ProductFeatures", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  updateProductFeature: async (
    id: number,
    payload: ProductFeatureFormValues,
  ) => {
    const response = await fetch(`/api/ProductFeatures/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, id }),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  deleteProductFeature: async (id: number) => {
    const response = await fetch(`/api/ProductFeatures/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  toggleProductFeature: async (id: number) => {
    const response = await fetch(`/api/ProductFeatures/${id}/Toggle`, {
      method: "PUT",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },
};
