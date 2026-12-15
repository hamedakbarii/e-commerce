import type { AutoCompleteOption } from "@/components/AutoCompleteUi";

interface SelectListResponse {
  data?: {
    list?: Array<Record<string, unknown>>;
  };
}

async function getList(url: string, errorMessage: string) {
  const response = await fetch(url, { cache: "no-store" });

  if (!response.ok) throw new Error(errorMessage);

  const body = (await response.json().catch(() => null)) as
    | SelectListResponse
    | null;

  return Array.isArray(body?.data?.list) ? body.data.list : [];
}

export const productSelectService = {
  getColors: async (): Promise<AutoCompleteOption[]> => {
    const list = await getList("/api/Color/SelectList", "خطا در دریافت رنگها");

    return list.map((item) => ({
      id: Number(item.id),
      label:
        (typeof item.colorName === "string" && item.colorName) ||
        (typeof item.colorCode === "string" && item.colorCode) ||
        `رنگ ${String(item.id)}`,
      hint: typeof item.colorCode === "string" ? item.colorCode : undefined,
      swatch: typeof item.colorCode === "string" ? item.colorCode : undefined,
    }));
  },

  getBrands: async (): Promise<AutoCompleteOption[]> => {
    const list = await getList("/api/Brand/SelectList", "خطا در دریافت برندها");

    return list.map((item) => ({
      id: Number(item.id),
      label:
        (typeof item.title === "string" && item.title) ||
        `برند ${String(item.id)}`,
    }));
  },
};
