import { NextRequest } from "next/server";
import { proxyToApi } from "@/lib/apiProxy";

export const dynamic = "force-dynamic";

/** Forwards the admin token cookie so the backend accepts the update. */
export async function PUT(request: NextRequest) {
  return proxyToApi(request, "Settings/Admin/General");
}

export async function GET(request: NextRequest) {
  return proxyToApi(request, "Settings/Admin/General");
}
