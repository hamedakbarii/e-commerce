import { NextRequest, NextResponse } from "next/server";
import { proxyToApi } from "@/lib/apiProxy";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

export async function PUT(request: NextRequest) {
  return proxyToApi(request, "Settings/Admin/General");
}

export async function GET() {
  try {
    const response = await fetch(`${API_URL}/Settings/General`, {
      cache: "no-store",
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در دریافت تنظیمات عمومی" },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching general settings:", error);
    return NextResponse.json(
      { error: "خطا در دریافت تنظیمات عمومی" },
      { status: 500 },
    );
  }
}
