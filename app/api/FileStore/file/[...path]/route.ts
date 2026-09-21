import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL || "http://apiashop.runasp.net/api";
const API_BASE = API_URL.replace(/\/api\/?$/, "");

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const segments = (await params).path;

  if (!segments || segments.length === 0) {
    return new NextResponse("Missing path", { status: 400 });
  }

  if (
    segments.some(
      (segment) =>
        segment.includes("/") ||
        segment === ".." ||
        segment.startsWith("http:") ||
        segment.startsWith("https:"),
    )
  ) {
    return new NextResponse("Invalid path", { status: 400 });
  }

  const path = segments.join("/");

  try {
    const upstream = await fetch(`${API_BASE}/${path}`, {
      cache: "no-store",
    });

    if (!upstream.ok) {
      return new NextResponse("Not found", { status: upstream.status });
    }

    const contentType =
      upstream.headers.get("content-type") || "application/octet-stream";

    return new NextResponse(upstream.body, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Proxy error", { status: 502 });
  }
}