import { NextRequest } from "next/server";
import { proxyToApi } from "@/lib/apiProxy";

export const dynamic = "force-dynamic";

/** Admin dashboard summary. Query params (Months, RecentOrders) pass through. */
export async function GET(request: NextRequest) {
  return proxyToApi(request, "AdminDashboard");
}
