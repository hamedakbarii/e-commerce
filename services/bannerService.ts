import type { Banner, BannerFormValues } from "@/app/admin/banner/types";

export interface BannerListParams {
  Q?: string;
  Type?: number;
  PageNumber?: number;
  PageSize?: number;
}

export function extractBanners(response: unknown): Banner[] {
  if (Array.isArray(response)) return response as Banner[];
  if (!response || typeof response !== "object") return [];

  const result = response as {
    data?: Banner[] | { list?: Banner[]; data?: { list?: Banner[] } };
    list?: Banner[];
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

function buildQuery(params?: BannerListParams) {
  if (!params) return "";

  const searchParams = new URLSearchParams();

  if (params.Q) searchParams.set("Q", params.Q);
  if (params.Type !== undefined) searchParams.set("Type", String(params.Type));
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

/** Checks whether a banner is active and inside its optional date window. */
export function isBannerVisibleNow(banner: Banner, now = Date.now()) {
  if (banner.status === false) return false;

  if (banner.startDate) {
    const start = Date.parse(banner.startDate);
    if (!Number.isNaN(start) && now < start) return false;
  }

  if (banner.endDate) {
    const end = Date.parse(banner.endDate);
    if (!Number.isNaN(end) && now > end) return false;
  }

  return true;
}

export function sortBannersByOrder(banners: Banner[]) {
  return [...banners].sort(
    (first, second) =>
      (first.order ?? 0) - (second.order ?? 0) || first.id - second.id,
  );
}

export const bannerService = {
  getBanners: async (params?: BannerListParams) => {
    const response = await fetch(`/api/Banner${buildQuery(params)}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },

  getBanner: async (id: number) => {
    const response = await fetch(`/api/Banner/${id}`, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },

  createBanner: async (payload: BannerFormValues) => {
    const response = await fetch("/api/Banner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  updateBanner: async (id: number, payload: BannerFormValues) => {
    const response = await fetch(`/api/Banner/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  deleteBanner: async (id: number) => {
    const response = await fetch(`/api/Banner/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  toggleBanner: async (id: number) => {
    const response = await fetch(`/api/Banner/${id}/Toggle`, {
      method: "PUT",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },
};
