import { NextRequest, NextResponse } from "next/server";
import { colorSchema } from "@/app/admin/colors/schema";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

function authHeaders(request: NextRequest): Record<string, string> {
  const headers: Record<string, string> = {};
  const token = request.cookies.get("auth_token")?.value;
  if (token?.split(".").length === 3) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function GET(request: NextRequest) {
  try {
    const response = await fetch(
      `${API_URL}/Color${request.nextUrl.search}`,
      {
        cache: "no-store",
        headers: authHeaders(request),
      },
    );
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در دریافت رنگ‌ها" },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching colors:", error);
    return NextResponse.json(
      { error: "خطا در دریافت رنگ‌ها" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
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

    const response = await fetch(`${API_URL}/Color`, {
      method: "POST",
      headers: {
        ...authHeaders(request),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(validation.data),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: data?.message ?? "خطا در ایجاد رنگ",
          details: data,
        },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error creating color:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد رنگ" },
      { status: 500 },
    );
  }
}
