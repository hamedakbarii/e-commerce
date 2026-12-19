import type { Brand, BrandFormValues } from "@/app/admin/brands/types";

interface BrandListParams {
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
}

export function extractBrands(response: unknown): Brand[] {
  if (Array.isArray(response)) return response as Brand[];
  if (!response || typeof response !== "object") return [];

  const result = response as {
    data?: Brand[] | { list?: Brand[]; data?: { list?: Brand[] } };
    list?: Brand[];
  };

  if (Array.isArray(result.data)) return result.data;
  if (result.data && Array.isArray(result.data.list)) return result.data.list;
  if (
    result.data &&
    typeof result.data === "object" &&
    "data" in result.data &&
    result.data.data &&
    Array.isArray(result.data.data.list)
  ) {
    return result.data.data.list;
  }
  if (Array.isArray(result.list)) return result.list;

  return [];
}

function buildQuery(params?: BrandListParams) {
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

export const brandService = {
  getBrands: async (params?: BrandListParams) => {
    const response = await fetch(`/api/Brand${buildQuery(params)}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },

  getBrand: async (id: number) => {
    const response = await fetch(`/api/Brand/${id}`, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },

  createBrand: async (payload: BrandFormValues) => {
    const response = await fetch("/api/Brand", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  updateBrand: async (id: number, payload: BrandFormValues) => {
    const response = await fetch(`/api/Brand/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  deleteBrand: async (id: number) => {
    const response = await fetch(`/api/Brand/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  toggleBrand: async (id: number) => {
    const response = await fetch(`/api/Brand/${id}/Toggle`, {
      method: "PUT",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },
};
