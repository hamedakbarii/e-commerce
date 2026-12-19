import { NextRequest, NextResponse } from "next/server";
import {
  brandSchema,
  toBrandApiPayload,
} from "@/app/admin/brands/schema";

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
      { error: "شناسه برند معتبر نیست" },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${API_URL}/Brand/${id}`, {
      cache: "no-store",
      headers: authHeaders(request),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در دریافت برند" },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching brand:", error);
    return NextResponse.json(
      { error: "خطا در دریافت برند" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!isValidId(id)) {
    return NextResponse.json(
      { error: "شناسه برند معتبر نیست" },
      { status: 400 },
    );
  }

  try {
    const validation = brandSchema.safeParse(await request.json());

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "اطلاعات برند معتبر نیست",
          issues: validation.error.issues,
        },
        { status: 400 },
      );
    }

    const response = await fetch(`${API_URL}/Brand/${id}`, {
      method: "PUT",
      headers: {
        ...authHeaders(request),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...toBrandApiPayload(validation.data),
        id: Number(id),
      }),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: data?.message ?? "خطا در ویرایش برند",
          details: data,
        },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error updating brand:", error);
    return NextResponse.json(
      { error: "خطا در ویرایش برند" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!isValidId(id)) {
    return NextResponse.json(
      { error: "شناسه برند معتبر نیست" },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${API_URL}/Brand/${id}`, {
      method: "DELETE",
      headers: authHeaders(request),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: data?.message ?? "خطا در حذف برند",
          details: data,
        },
        { status: response.status },
      );
    }

    return NextResponse.json(data ?? { success: true }, {
      status: response.status,
    });
  } catch (error) {
    console.error("Error deleting brand:", error);
    return NextResponse.json(
      { error: "خطا در حذف برند" },
      { status: 500 },
    );
  }
}
