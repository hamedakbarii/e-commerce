import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

async function readResponse(response: Response) {
  return response.json().catch(() => null);
}

export async function GET(request: NextRequest) {
  try {
    const response = await fetch(
      `${API_URL}/Articles${request.nextUrl.search}`,
      { cache: "no-store" },
    );
    const data = await readResponse(response);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در دریافت مقالات" },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching articles:", error);
    return NextResponse.json(
      { error: "خطا در دریافت مقالات" },
      { status: 500 },
    );
  }
}
