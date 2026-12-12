import { NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

export async function GET() {
  try {
    const response = await fetch(`${API_URL}/Faq`, { cache: "no-store" });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در دریافت سوالات متداول" },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching FAQs:", error);
    return NextResponse.json(
      { error: "خطا در دریافت سوالات متداول" },
      { status: 500 },
    );
  }
}
