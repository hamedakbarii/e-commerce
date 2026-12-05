import type { NextRequest } from "next/server";
import { proxyToApi } from "@/lib/apiProxy";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  return proxyToApi(request, `Articles/${encodeURIComponent(slug)}`);
}
