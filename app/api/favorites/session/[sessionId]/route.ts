import { NextRequest, NextResponse } from "next/server";
import { proxyToApi } from "@/lib/apiProxy";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ sessionId: string }> };

export async function GET(request: NextRequest, ctx: RouteContext) {
  const { sessionId } = await ctx.params;

  if (!/^[A-Za-z0-9-]{8,64}$/.test(sessionId)) {
    return NextResponse.json(
      { error: "شناسه نشست نامعتبر است" },
      { status: 400 },
    );
  }

  return proxyToApi(
    request,
    `Product/favorites/session/${encodeURIComponent(sessionId)}`,
  );
}
