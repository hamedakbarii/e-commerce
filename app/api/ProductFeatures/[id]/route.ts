import { NextRequest, NextResponse } from "next/server";
import { proxyToApi } from "@/lib/apiProxy";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return NextResponse.json(
      { error: "شناسه ویژگی معتبر نیست" },
      { status: 400 },
    );
  }

  return proxyToApi(request, `ProductFeatures/${id}`);
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return NextResponse.json(
      { error: "شناسه ویژگی معتبر نیست" },
      { status: 400 },
    );
  }

  return proxyToApi(request, `ProductFeatures/${id}`);
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return NextResponse.json(
      { error: "شناسه ویژگی معتبر نیست" },
      { status: 400 },
    );
  }

  return proxyToApi(request, `ProductFeatures/${id}`);
}
