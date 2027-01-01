import type { Company, CompanyFormValues } from "@/app/admin/companies/types";

export function extractCompanies(response: unknown): Company[] {
  if (Array.isArray(response)) return response as Company[];
  if (!response || typeof response !== "object") return [];

  const result = response as {
    data?: Company[] | { list?: Company[]; data?: { list?: Company[] } };
    list?: Company[];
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

export function extractCompany(response: unknown): Company | null {
  if (!response || typeof response !== "object") return null;

  const result = response as {
    data?: Company | { data?: Company };
    id?: number;
  };

  const candidate =
    result.data && typeof result.data === "object"
      ? "data" in result.data && result.data.data
        ? result.data.data
        : result.data
      : result;

  if (
    candidate &&
    typeof candidate === "object" &&
    "id" in candidate &&
    typeof candidate.id === "number"
  ) {
    return candidate as Company;
  }

  return null;
}

async function getErrorMessage(response: Response) {
  const body = await response.json().catch(() => null);

  return body?.error || body?.message || "خطا در ارتباط با سرور";
}

export const companyService = {
  getCompanies: async () => {
    const response = await fetch("/api/Company", { cache: "no-store" });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },

  getCompany: async (id: number) => {
    const response = await fetch(`/api/Company/${id}`, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },

  createCompany: async (payload: CompanyFormValues) => {
    const response = await fetch("/api/Company", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  updateCompany: async (id: number, payload: CompanyFormValues) => {
    const response = await fetch(`/api/Company/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  deleteCompany: async (id: number) => {
    const response = await fetch(`/api/Company/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },
};
