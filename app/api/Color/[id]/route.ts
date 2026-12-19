import { NextRequest, NextResponse } from "next/server";
import { colorSchema } from "@/app/admin/colors/schema";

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

function isValidId(id: string) {
  return /^\d+$/.test(id);
}

export async function GET(request: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!isValidId(id)) {
    return NextResponse.json(
      { error: "شناسه رنگ معتبر نیست" },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${API_URL}/Color/${id}`, {
      cache: "no-store",
      headers: authHeaders(request),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در دریافت رنگ" },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching color:", error);
    return NextResponse.json(
      { error: "خطا در دریافت رنگ" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!isValidId(id)) {
    return NextResponse.json(
      { error: "شناسه رنگ معتبر نیست" },
      { status: 400 },
    );
  }

  try {
    const validation = colorSchema.safeParse(await request.json());

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "اطلاعات رنگ معتبر نیست",
          issues: validation.error.issues,
        },
        { status: 400 },
      );
    }

    const response = await fetch(`${API_URL}/Color/${id}`, {
      method: "PUT",
      headers: {
        ...authHeaders(request),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...validation.data,
        id: Number(id),
      }),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: data?.message ?? "خطا در ویرایش رنگ",
          details: data,
        },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error updating color:", error);
    return NextResponse.json(
      { error: "خطا در ویرایش رنگ" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!isValidId(id)) {
    return NextResponse.json(
      { error: "شناسه رنگ معتبر نیست" },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${API_URL}/Color/${id}`, {
      method: "DELETE",
      headers: authHeaders(request),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: data?.message ?? "خطا در حذف رنگ",
          details: data,
        },
        { status: response.status },
      );
    }

    return NextResponse.json(data ?? { success: true }, {
      status: response.status,
    });
  } catch (error) {
    console.error("Error deleting color:", error);
    return NextResponse.json(
      { error: "خطا در حذف رنگ" },
      { status: 500 },
    );
  }
}
