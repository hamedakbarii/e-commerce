import { NextRequest } from "next/server";

const API_URL = process.env.API_URL || "http://apiashop.runasp.net/api";
const API_BASE = API_URL.replace(/\/api\/?$/, "");

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get("path") || "";

  if (!path) {
    return new Response("Missing path", { status: 400 });
  }

  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.includes("..")
  ) {
    return new Response("Invalid path", { status: 400 });
  }

  try {
    const upstream = await fetch(`${API_BASE}/${path.replace(/^\/+/, "")}`, {
      cache: "no-store",
    });

    if (!upstream.ok) {
      return new Response("Not found", { status: upstream.status });
    }

    const contentType = upstream.headers.get("content-type") || "application/octet-stream";

    return new Response(upstream.body, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Proxy error", { status: 502 });
  }
}