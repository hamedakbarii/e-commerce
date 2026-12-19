import { NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

export async function PUT(request: Request) {
  try {
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "بدنه درخواست نامعتبر است" },
        { status: 400 },
      );
    }

    const response = await fetch(`${API_URL}/Settings/Admin/General`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در ذخیره تنظیمات عمومی", details: data },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error updating general settings:", error);
    return NextResponse.json(
      { error: "خطا در ذخیره تنظیمات عمومی" },
      { status: 500 },
    );
  }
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
