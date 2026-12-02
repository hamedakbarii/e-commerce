import { NextRequest, NextResponse } from "next/server";
import { proxyToApi } from "@/lib/apiProxy";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ productId: string; sessionId: string }> };

async function handle(request: NextRequest, ctx: RouteContext) {
  const { productId, sessionId } = await ctx.params;

  if (!/^\d+$/.test(productId)) {
    return NextResponse.json(
      { error: "شناسه محصول نامعتبر است" },
      { status: 400 },
    );
  }

  if (!/^[A-Za-z0-9-]{8,64}$/.test(sessionId)) {
    return NextResponse.json(
      { error: "شناسه نشست نامعتبر است" },
      { status: 400 },
    );
  }

  return proxyToApi(
    request,
    `Product/${productId}/favorite/session/${encodeURIComponent(sessionId)}`,
  );
}

export async function PUT(request: NextRequest, ctx: RouteContext) {
  return handle(request, ctx);
}

export async function DELETE(request: NextRequest, ctx: RouteContext) {
  return handle(request, ctx);
}
