import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

export const dynamic = "force-dynamic";

function isValidPath(segments: string[]) {
  return segments.every(
    (segment) =>
      segment.length > 0 &&
      !segment.includes("/") &&
      segment !== ".." &&
      segment !== "." &&
      !segment.startsWith("http:") &&
      !segment.startsWith("https:"),
  );
}

async function proxy(request: NextRequest, segments: string[]) {
  if (!segments.length || !isValidPath(segments)) {
    return NextResponse.json({ error: "مسیر نامعتبر" }, { status: 400 });
  }

  const target = `${API_URL}/${segments.join("/")}${request.nextUrl.search}`;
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
    const response = await fetch(target, init);
    const data = await response.json().catch(() => null);

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Cart proxy error:", error);
    return NextResponse.json(
      { error: "خطا در ارتباط با سبد خرید" },
      { status: 502 },
    );
  }
}

type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, ctx: RouteContext) {
  return proxy(request, (await ctx.params).path);
}

export async function POST(request: NextRequest, ctx: RouteContext) {
  return proxy(request, (await ctx.params).path);
}

export async function PUT(request: NextRequest, ctx: RouteContext) {
  return proxy(request, (await ctx.params).path);
}

export async function DELETE(request: NextRequest, ctx: RouteContext) {
  return proxy(request, (await ctx.params).path);
}