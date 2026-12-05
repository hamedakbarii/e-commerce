import type { NextRequest } from "next/server";
import { proxyToApi } from "@/lib/apiProxy";

export async function GET(request: NextRequest) {
  return proxyToApi(request, "Articles");
}
