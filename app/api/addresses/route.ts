import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

export const dynamic = "force-dynamic";

async function proxy(request: NextRequest) {
  const headers: Record<string, string> = {};
  const token = request.cookies.get("auth_token")?.value;

  if (token?.split(".").length === 3) {
    headers.Authorization = `Bearer ${token}`;
  }

  const init: RequestInit = {
    method: request.method,
    cache: "no-store",
    headers,
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    const body = await request.text();
    headers["Content-Type"] = "application/json";
    init.body = body || undefined;
  }

  try {
    const response = await fetch(
      `${API_URL}/Account/Address/Addresses${request.nextUrl.search}`,
      init,
    );
    const data = await response.json().catch(() => null);

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Address proxy error:", error);
    return NextResponse.json(
      { error: "ارتباط با سرویس نشانی برقرار نشد" },
      { status: 502 },
    );
  }
}

export const GET = proxy;
export const POST = proxy;
