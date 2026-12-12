import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

type Ctx = { params: Promise<{ id: string }> };

function authHeaders(request: NextRequest): Record<string, string> {
  const headers: Record<string, string> = {};
  const token = request.cookies.get("auth_token")?.value;
  if (token?.split(".").length === 3) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "بدنه درخواست نامعتبر است" }, { status: 400 });
    }

    const response = await fetch(`${API_URL}/Faq/Admin/${id}`, {
      method: "PUT",
      headers: { ...authHeaders(request), "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در ویرایش سوال", details: data },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error updating FAQ:", error);
    return NextResponse.json({ error: "خطا در ویرایش سوال" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const response = await fetch(`${API_URL}/Faq/Admin/${id}`, {
      method: "DELETE",
      headers: authHeaders(request),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در حذف سوال", details: data },
        { status: response.status },
      );
    }

    return NextResponse.json(data ?? { success: true }, { status: response.status });
  } catch (error) {
    console.error("Error deleting FAQ:", error);
    return NextResponse.json({ error: "خطا در حذف سوال" }, { status: 500 });
  }
}
