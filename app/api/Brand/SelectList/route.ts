import { NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

export async function GET() {
  try {
    const response = await fetch(`${API_URL}/Brand/SelectList`, {
      cache: "no-store",
    });
    const data = await response.json().catch(() => null);

    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { error: "خطا در دریافت برندها" },
      { status: 500 },
    );
  }
}
