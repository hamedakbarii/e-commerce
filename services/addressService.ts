function getErrorMessage(data: unknown, fallback: string) {
  if (!data || typeof data !== "object") return fallback;

  const body = data as { message?: string; error?: string; errors?: unknown };
  if (Array.isArray(body.errors) && typeof body.errors[0] === "string") {
    return body.errors[0];
  }

  return body.message || body.error || fallback;
}

export interface ShippingDetails {
  fullName: string;
  mobile: string;
  postalCode: string;
  city: string;
  address: string;
}

export interface SavedAddress {
  id: number;
  title?: string | null;
  recipientName?: string | null;
  province?: string | null;
  city?: string | null;
  postalCode?: string | null;
  addressLine?: string | null;
  mobileNumber?: string | null;
  isDefault?: boolean;
}

interface AddressPayload {
  title: string;
  recipientName: string;
  province: string;
  city: string;
  postalCode: string;
  addressLine: string;
  mobileNumber: string;
  isDefault: boolean;
}

function asAddressList(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;

  if (value && typeof value === "object") {
    const body = value as { data?: unknown; items?: unknown };
    return asAddressList(body.data ?? body.items);
  }

  return [];
}

function normalizeAddresses(data: unknown): SavedAddress[] {
  const list = asAddressList(data);

  return list.flatMap((address) => {
    if (!address || typeof address !== "object") return [];

    const raw = address as SavedAddress;
    const id = Number(raw.id);
    if (!Number.isInteger(id)) return [];

    return [{ ...raw, id }];
  });
}

const getAddresses = async (): Promise<SavedAddress[]> => {
  const response = await fetch("/api/addresses", { cache: "no-store" });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(getErrorMessage(data, "دریافت نشانی‌های قبلی ناموفق بود"));
  }

  return normalizeAddresses(data);
};

const createAddress = async (payload: AddressPayload): Promise<number> => {
  const response = await fetch("/api/addresses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(getErrorMessage(data, "ثبت نشانی ناموفق بود"));
  }

  const addressId = (data as { data?: { id?: number } } | null)?.data?.id;
  if (typeof addressId !== "number") {
    throw new Error("شناسه نشانی در پاسخ سرور وجود ندارد");
  }

  return addressId;
};

const attachOrderShippingAddress = async (
  orderId: number,
  addressId: number,
) => {
  const response = await fetch(`/api/order/${orderId}/shipping-address`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ addressId }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(
      getErrorMessage(data, "اتصال نشانی به سفارش ناموفق بود"),
    );
  }
};

/** Reads the signed-in user's previously saved addresses. */
export const addressService = {
  getAddresses,

  attachOrderShippingAddress,

  /** Saves the checkout form as an address and attaches it to the order. */
  saveOrderShippingAddress: async (
    orderId: number,
    details: ShippingDetails,
  ) => {
    const [province, city = ""] = details.city
      .split("/")
      .map((part) => part.trim());

    const addressId = await createAddress({
      title: "منزل",
      recipientName: details.fullName,
      province,
      city: city || province,
      postalCode: details.postalCode,
      addressLine: details.address,
      mobileNumber: details.mobile,
      isDefault: false,
    });

    await attachOrderShippingAddress(orderId, addressId);
  },
};
