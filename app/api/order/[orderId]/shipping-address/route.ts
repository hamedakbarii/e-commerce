import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ orderId: string }> };

export async function PUT(request: NextRequest, ctx: RouteContext) {
  const { orderId } = await ctx.params;

  if (!/^\d+$/.test(orderId)) {
    return NextResponse.json(
      { error: "شناسه سفارش نامعتبر است" },
      { status: 400 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    addressId?: number;
  } | null;

  if (typeof body?.addressId !== "number") {
    return NextResponse.json(
      { error: "شناسه نشانی نامعتبر است" },
      { status: 400 },
    );
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const token = request.cookies.get("auth_token")?.value;

  if (token?.split(".").length === 3) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(
      `${API_URL}/Order/${orderId}/shipping-address`,
      {
        method: "PUT",
        headers,
        body: JSON.stringify({ addressId: body.addressId }),
        cache: "no-store",
      },
    );
    const data = await response.json().catch(() => null);

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Shipping address proxy error:", error);
    return NextResponse.json(
      { error: "ارتباط با سرویس نشانی برقرار نشد" },
      { status: 502 },
    );
  }
}
