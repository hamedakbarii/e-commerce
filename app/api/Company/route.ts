import { NextRequest, NextResponse } from "next/server";
import {
  companySchema,
  toCompanyApiPayload,
} from "@/app/admin/companies/schema";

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
      `${API_URL}/Company${request.nextUrl.search}`,
      {
        cache: "no-store",
        headers: authHeaders(request),
      },
    );
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در دریافت شرکت‌ها" },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching companies:", error);
    return NextResponse.json(
      { error: "خطا در دریافت شرکت‌ها" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const validation = companySchema.safeParse(await request.json());

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "اطلاعات شرکت معتبر نیست",
          issues: validation.error.issues,
        },
        { status: 400 },
      );
    }

    const response = await fetch(`${API_URL}/Company`, {
      method: "POST",
      headers: {
        ...authHeaders(request),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(toCompanyApiPayload(validation.data)),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: data?.message ?? "خطا در ایجاد شرکت",
          details: data,
        },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error creating company:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد شرکت" },
      { status: 500 },
    );
  }
}
