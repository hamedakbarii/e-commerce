import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ orderId: string }> };

export async function POST(request: NextRequest, ctx: RouteContext) {
  const { orderId } = await ctx.params;

  if (!/^\d+$/.test(orderId)) {
    return NextResponse.json(
      { error: "شناسه سفارش نامعتبر است" },
      { status: 400 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    successReturnUrl?: string;
    failedReturnUrl?: string;
  } | null;

  if (!body?.successReturnUrl || !body.failedReturnUrl) {
    return NextResponse.json(
      { error: "آدرسهای بازگشت پرداخت الزامی است" },
      { status: 400 },
    );
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // The backend accepts anonymous payments, but forward the token when present.
  const token = request.cookies.get("auth_token")?.value;
  if (token?.split(".").length === 3) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    // The backend route is literally `/api/Order{orderId}/pay` (no slash).
    const response = await fetch(`${API_URL}/Order${orderId}/pay`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        successReturnUrl: body.successReturnUrl,
        failedReturnUrl: body.failedReturnUrl,
      }),
      cache: "no-store",
    });
    const data = await response.json().catch(() => null);

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Payment proxy error:", error);
    return NextResponse.json(
      { error: "ارتباط با سرویس پرداخت برقرار نشد" },
      { status: 502 },
    );
  }
}
