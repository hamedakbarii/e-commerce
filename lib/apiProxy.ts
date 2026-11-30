import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

function getAuthHeaders(request: NextRequest) {
  const headers: Record<string, string> = {};
  const token = request.cookies.get("auth_token")?.value;

  if (token?.split(".").length === 3) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

/** Forwards a request to the backend, keeping the auth cookie server-side. */
export async function proxyToApi(request: NextRequest, path: string) {
  const headers = getAuthHeaders(request);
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
      `${API_URL}/${path}${request.nextUrl.search}`,
      init,
    );
    const data = await response.json().catch(() => null);

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error(`API proxy error (${path}):`, error);
    return NextResponse.json(
      { error: "ارتباط با سرور برقرار نشد" },
      { status: 502 },
    );
  }
}
