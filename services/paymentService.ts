function getErrorMessage(data: unknown, fallback: string) {
  if (!data || typeof data !== "object") return fallback;

  const body = data as {
    message?: string;
    error?: string;
    errors?: unknown;
  };

  if (Array.isArray(body.errors) && typeof body.errors[0] === "string") {
    return body.errors[0];
  }

  return body.message || body.error || fallback;
}

export interface PreparePaymentResult {
  gatewayUrl: string;
  orderTransactionId?: number;
}

export const paymentService = {
  /** Starts a payment and returns the gateway URL to redirect the buyer to. */
  preparePayment: async (
    orderId: number,
    successReturnUrl: string,
    failedReturnUrl: string,
  ): Promise<PreparePaymentResult> => {
    const response = await fetch(`/api/order/${orderId}/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ successReturnUrl, failedReturnUrl }),
    });
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        getErrorMessage(payload, "آمادهسازی پرداخت ناموفق بود"),
      );
    }

    const data = (payload as { data?: Record<string, unknown> } | null)
      ?.data;
    const gatewayUrl =
      typeof data?.gatewayUrl === "string"
        ? data.gatewayUrl
        : typeof data?.url === "string"
          ? data.url
          : "";

    if (!gatewayUrl) {
      throw new Error("آدرس درگاه پرداخت در پاسخ سرور وجود ندارد");
    }

    let parsed: URL;
    try {
      parsed = new URL(gatewayUrl);
    } catch {
      throw new Error("آدرس درگاه پرداخت معتبر نیست");
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("آدرس درگاه پرداخت معتبر نیست");
    }

    return {
      gatewayUrl: parsed.toString(),
      orderTransactionId:
        typeof data?.orderTransactionId === "number"
          ? data.orderTransactionId
          : undefined,
    };
  },
};
