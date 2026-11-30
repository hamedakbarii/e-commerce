import { NextRequest } from "next/server";
import { proxyToApi } from "@/lib/apiProxy";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  return proxyToApi(request, "Account/Profile");
}

export async function PUT(request: NextRequest) {
  return proxyToApi(request, "Account/Profile");
}
