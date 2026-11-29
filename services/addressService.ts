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

const attachToOrder = async (orderId: number, addressId: number) => {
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

/** Saves the checkout form as an address and attaches it to the order. */
export const addressService = {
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

    await attachToOrder(orderId, addressId);
  },
};
