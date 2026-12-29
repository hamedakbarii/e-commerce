import { NextRequest, NextResponse } from "next/server";
import {
  bannerSchema,
  toBannerApiPayload,
} from "@/app/admin/banner/schema";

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
      { error: "شناسه بنر معتبر نیست" },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${API_URL}/Banner/${id}`, {
      cache: "no-store",
      headers: authHeaders(request),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در دریافت بنر" },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching banner:", error);
    return NextResponse.json(
      { error: "خطا در دریافت بنر" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!isValidId(id)) {
    return NextResponse.json(
      { error: "شناسه بنر معتبر نیست" },
      { status: 400 },
    );
  }

  try {
    const validation = bannerSchema.safeParse(await request.json());

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "اطلاعات بنر معتبر نیست",
          issues: validation.error.issues,
        },
        { status: 400 },
      );
    }

    const response = await fetch(`${API_URL}/Banner/${id}`, {
      method: "PUT",
      headers: {
        ...authHeaders(request),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...toBannerApiPayload(validation.data),
        id: Number(id),
      }),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: data?.message ?? "خطا در ویرایش بنر",
          details: data,
        },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error updating banner:", error);
    return NextResponse.json(
      { error: "خطا در ویرایش بنر" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!isValidId(id)) {
    return NextResponse.json(
      { error: "شناسه بنر معتبر نیست" },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${API_URL}/Banner/${id}`, {
      method: "DELETE",
      headers: authHeaders(request),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: data?.message ?? "خطا در حذف بنر",
          details: data,
        },
        { status: response.status },
      );
    }

    return NextResponse.json(data ?? { success: true }, {
      status: response.status,
    });
  } catch (error) {
    console.error("Error deleting banner:", error);
    return NextResponse.json(
      { error: "خطا در حذف بنر" },
      { status: 500 },
    );
  }
}
