import { NextRequest, NextResponse } from "next/server";
import {
  categorySchema,
  toCategoryApiPayload,
} from "@/app/admin/categories/schema";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

function authHeaders(request: NextRequest): Record<string, string> {
  const headers: Record<string, string> = {};
  const token = request.cookies.get("auth_token")?.value;

  if (token?.split(".").length === 3) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function readResponse(response: Response) {
  return response.json().catch(() => null);
}

export async function GET() {
  try {
    const response = await fetch(`${API_URL}/Category`, { cache: "no-store" });
    const data = await readResponse(response);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در دریافت دسته‌بندی‌ها" },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { error: "خطا در دریافت دسته‌بندی‌ها" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const validation = categorySchema.safeParse(await request.json());

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "اطلاعات دسته‌بندی معتبر نیست",
          issues: validation.error.issues,
        },
        { status: 400 },
      );
    }

    const response = await fetch(`${API_URL}/Category`, {
      method: "POST",
      headers: {
        ...authHeaders(request),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(toCategoryApiPayload(validation.data)),
    });
    const data = await readResponse(response);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: data?.message ?? "خطا در ایجاد دسته‌بندی",
          details: data,
        },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error creating category:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد دسته‌بندی" },
      { status: 500 },
    );
  }
}
