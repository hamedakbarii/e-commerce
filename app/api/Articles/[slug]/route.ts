<<<<<<< HEAD
import type { NextRequest } from "next/server";
import { proxyToApi } from "@/lib/apiProxy";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  return proxyToApi(request, `Articles/${encodeURIComponent(slug)}`);
=======
import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

async function readResponse(response: Response) {
  return response.json().catch(() => null);
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const response = await fetch(
      `${API_URL}/Articles/${encodeURIComponent(slug)}`,
      { cache: "no-store" },
    );
    const data = await readResponse(response);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در دریافت مقاله" },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching article:", error);
    return NextResponse.json(
      { error: "خطا در دریافت مقاله" },
      { status: 500 },
    );
  }
>>>>>>> ca6d9f1e323156b6570ecf11a5827566d8825a7c
}
