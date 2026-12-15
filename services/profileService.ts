type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getErrorMessage(data: unknown, fallback: string) {
  if (!isRecord(data)) return fallback;

  if (Array.isArray(data.errors) && typeof data.errors[0] === "string") {
    return data.errors[0];
  }

  return (
    (typeof data.message === "string" && data.message) ||
    (typeof data.error === "string" && data.error) ||
    fallback
  );
}

function pickString(source: JsonRecord, keys: string[]) {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value) return value;
    if (typeof value === "number") return String(value);
  }

  return "";
}

function pickNumber(source: JsonRecord, keys: string[], fallback = 0) {
  for (const key of keys) {
    const value = Number(source[key]);
    if (Number.isFinite(value)) return value;
  }

  return fallback;
}

/** Peels `data` / `info` wrappers until a plain record is found. */
function unwrapRecord(value: unknown, depth = 0): JsonRecord | null {
  if (depth > 4 || !isRecord(value)) return null;

  for (const key of ["data", "info", "user", "profile", "result"]) {
    if (key in value) {
      const nested = unwrapRecord(value[key], depth + 1);
      if (nested) return nested;
    }
  }

  return value;
}

/** Peels `data` / `list` / `items` wrappers until an array is found. */
function extractList(value: unknown, depth = 0): unknown[] {
  if (Array.isArray(value)) return value;
  if (depth > 4 || !isRecord(value)) return [];

  for (const key of ["data", "list", "items", "records", "orders", "result"]) {
    if (key in value) return extractList(value[key], depth + 1);
  }

  return [];
}

export interface MyProfile {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  mobile: string;
  email: string;
  userName: string;
  isAdmin: boolean;
}

function normalizeProfile(value: unknown): MyProfile {
  const body = unwrapRecord(value) ?? {};
  const roles = Array.isArray(body.roles) ? body.roles.map(String) : [];
  const firstName = pickString(body, ["firstName"]);
  const lastName = pickString(body, ["lastName"]);
  const userName = pickString(body, ["userName", "username"]);
  const displayName =
    pickString(body, ["fullName", "name", "displayName"]) ||
    [firstName, lastName].filter(Boolean).join(" ") ||
    userName;

  return {
    id: pickString(body, ["id", "userId"]),
    firstName,
    lastName,
    displayName,
    mobile: pickString(body, ["mobile", "mobileNumber", "phoneNumber"]),
    email: pickString(body, ["email"]),
    userName,
    isAdmin:
      roles.some((role) => role.toLowerCase() === "admin") ||
      pickString(body, ["role"]).toLowerCase() === "admin",
  };
}

export interface MyOrderItem {
  id: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface MyOrder {
  id: number;
  displayId: number;
  status: number;
  totalAmount: number;
  createdAt: string;
  trackingNumber: string;
  shippingAddress: string;
  mobileNumber: string;
  items: MyOrderItem[];
}

function normalizeOrder(value: unknown): MyOrder | null {
  if (!isRecord(value)) return null;

  const id = Number(value.id);
  if (!Number.isInteger(id)) return null;

  const rawItems = (value.orderItems ?? value.items ?? []) as unknown[];

  return {
    id,
    displayId: pickNumber(value, ["displayId"], id) || id,
    status: pickNumber(value, ["status"]),
    totalAmount: pickNumber(value, ["totalAmount", "totalPrice"]),
    createdAt: pickString(value, ["createdAt", "createdAtPersian"]),
    trackingNumber: pickString(value, ["trackingNumber"]),
    shippingAddress: pickString(value, ["shippingAddress"]),
    mobileNumber: pickString(value, ["mobileNumber"]),
    items: Array.isArray(rawItems)
      ? rawItems.flatMap((item) => {
          if (!isRecord(item)) return [];
          const productId = Number(item.productId);
          if (!Number.isInteger(productId)) return [];

          return [
            {
              id: pickNumber(item, ["id"]),
              productId,
              quantity: pickNumber(item, ["quantity"], 1),
              unitPrice: pickNumber(item, ["unitPrice"]),
              totalPrice: pickNumber(item, ["totalPrice"]),
            },
          ];
        })
      : [],
  };
}

export function orderStatus(status: number) {
  const statuses: Record<number, { label: string; className: string }> = {
    0: { label: "ثبت شده", className: "bg-slate-100 text-slate-600" },
    1: { label: "در انتظار پرداخت", className: "bg-amber-100 text-amber-700" },
    2: { label: "پرداخت شده", className: "bg-sky-100 text-sky-700" },
    3: { label: "در حال پردازش", className: "bg-indigo-100 text-indigo-700" },
    4: { label: "ارسال شده", className: "bg-violet-100 text-violet-700" },
    5: { label: "تحویل شده", className: "bg-emerald-100 text-emerald-700" },
    6: { label: "لغو شده", className: "bg-rose-100 text-rose-700" },
  };

  return (
    statuses[status] ?? {
      label: `وضعیت ${status}`,
      className: "bg-slate-100 text-slate-600",
    }
  );
}

export interface FavoriteProduct {
  id: number;
  title: string;
  price: number;
  image: string;
  shortDescription: string;
  available: boolean;
}

function normalizeFavorites(value: unknown): FavoriteProduct[] {
  return extractList(value).flatMap((item) => {
    if (!isRecord(item)) return [];

    const id = Number(item.id);
    if (!Number.isInteger(id)) return [];

    return [
      {
        id,
        title: pickString(item, ["title", "name"]) || `محصول #${id}`,
        price: pickNumber(item, ["price"]),
        image: (() => {
          const raw = item.image ?? item.imageName ?? item.imageUrl;

          if (typeof raw === "string") return raw;
          if (raw && typeof raw === "object") {
            const reference = raw as JsonRecord;

            return typeof reference.url === "string" ? reference.url : "";
          }

          return "";
        })(),
        shortDescription: pickString(item, ["shortDescription", "description"]),
        available: item.status !== false,
      },
    ];
  });
}

export const profileService = {
  getProfile: async (): Promise<MyProfile> => {
    const response = await fetch("/api/Account/Profile", {
      cache: "no-store",
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(getErrorMessage(data, "دریافت اطلاعات حساب ناموفق بود"));
    }

    return normalizeProfile(data);
  },

  updateProfile: async (payload: { firstName: string; lastName: string }) => {
    const response = await fetch("/api/Account/Profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(getErrorMessage(data, "به‌روزرسانی اطلاعات ناموفق بود"));
    }
  },

  getMyOrders: async (pageSize = 20): Promise<MyOrder[]> => {
    const response = await fetch(
      `/api/orders?PageNumber=1&PageSize=${pageSize}`,
      { cache: "no-store" },
    );
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(getErrorMessage(data, "دریافت سفارش‌ها ناموفق بود"));
    }

    return extractList(data)
      .map(normalizeOrder)
      .filter((order): order is MyOrder => order !== null);
  },

  getFavorites: async (sessionId?: string): Promise<FavoriteProduct[]> => {
    const response = await fetch(
      sessionId
        ? `/api/favorites/session/${encodeURIComponent(sessionId)}`
        : "/api/favorites",
      { cache: "no-store" },
    );
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(getErrorMessage(data, "دریافت علاقه‌مندی‌ها ناموفق بود"));
    }

    return normalizeFavorites(data);
  },

  addFavorite: async (productId: number, sessionId?: string) => {
    const response = await fetch(
      sessionId
        ? `/api/favorites/${productId}/session/${encodeURIComponent(sessionId)}`
        : `/api/favorites/${productId}`,
      { method: "PUT" },
    );
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(getErrorMessage(data, "افزودن به علاقه‌مندی‌ها ناموفق بود"));
    }
  },

  removeFavorite: async (productId: number, sessionId?: string) => {
    const response = await fetch(
      sessionId
        ? `/api/favorites/${productId}/session/${encodeURIComponent(sessionId)}`
        : `/api/favorites/${productId}`,
      { method: "DELETE" },
    );
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(getErrorMessage(data, "حذف از علاقه‌مندی‌ها ناموفق بود"));
    }
  },
};
