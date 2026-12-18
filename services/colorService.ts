import type { Color, ColorFormValues } from "@/app/admin/colors/types";

interface ColorListParams {
  Q?: string;
  PageNumber?: number;
  PageSize?: number;
}

export function extractColors(response: unknown): Color[] {
  if (Array.isArray(response)) return response as Color[];
  if (!response || typeof response !== "object") return [];

  const result = response as {
    data?: Color[] | { list?: Color[]; data?: { list?: Color[] } };
    list?: Color[];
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

function buildQuery(params?: ColorListParams) {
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

export const colorService = {
  getColors: async (params?: ColorListParams) => {
    const response = await fetch(`/api/Color${buildQuery(params)}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },

  getColor: async (id: number) => {
    const response = await fetch(`/api/Color/${id}`, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },

  createColor: async (payload: ColorFormValues) => {
    const response = await fetch("/api/Color", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  updateColor: async (id: number, payload: ColorFormValues) => {
    const response = await fetch(`/api/Color/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  deleteColor: async (id: number) => {
    const response = await fetch(`/api/Color/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  toggleColor: async (id: number) => {
    const response = await fetch(`/api/Color/${id}/Toggle`, {
      method: "PUT",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },
};
