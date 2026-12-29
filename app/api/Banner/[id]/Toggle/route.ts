import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

type Ctx = { params: Promise<{ id: string }> };

function authHeaders(request: NextRequest): Record<string, string> {
  const headers: Record<string, string> = {};
  const token = request.cookies.get("auth_token")?.value;
  if (token?.split(".").length === 3) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return NextResponse.json(
      { error: "شناسه بنر معتبر نیست" },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${API_URL}/Banner/${id}/Toggle`, {
      method: "PUT",
      headers: authHeaders(request),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: data?.message ?? "خطا در تغییر وضعیت بنر",
          details: data,
        },
        { status: response.status },
      );
    }

    return NextResponse.json(data ?? { success: true }, {
      status: response.status,
    });
  } catch (error) {
    console.error("Error toggling banner:", error);
    return NextResponse.json(
      { error: "خطا در تغییر وضعیت بنر" },
      { status: 500 },
    );
  }
}
