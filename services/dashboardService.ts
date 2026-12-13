type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function num(source: JsonRecord, key: string) {
  const value = Number(source[key]);
  return Number.isFinite(value) ? value : 0;
}

function str(source: JsonRecord, key: string) {
  const value = source[key];
  return typeof value === "string" ? value : "";
}

function recordList(value: unknown) {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

export interface MonthlyRevenue {
  year: number;
  month: number;
  revenue: number;
}

export interface BestSellingProduct {
  productId: number;
  title: string;
  quantitySold: number;
  revenue: number;
}

export interface DashboardOrder {
  id: number;
  totalAmount: number;
  status: number;
  createdAt: string;
}

export interface AdminDashboardData {
  totalProducts: number;
  totalRevenue: number;
  todayRevenue: number;
  ordersToday: number;
  monthlyRevenue: MonthlyRevenue[];
  bestSellingProducts: BestSellingProduct[];
  recentOrders: DashboardOrder[];
}

export const dashboardService = {
  getDashboard: async (
    months = 5,
    recentOrders = 5,
  ): Promise<AdminDashboardData> => {
    const response = await fetch(
      `/api/AdminDashboard?Months=${months}&RecentOrders=${recentOrders}`,
      { cache: "no-store" },
    );
    const body = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        (isRecord(body) &&
          ((typeof body.message === "string" && body.message) ||
            (typeof body.error === "string" && body.error))) ||
          "دریافت آمار داشبورد ناموفق بود",
      );
    }

    const data = isRecord(body) && isRecord(body.data) ? body.data : {};

    return {
      totalProducts: num(data, "totalProducts"),
      totalRevenue: num(data, "totalRevenue"),
      todayRevenue: num(data, "todayRevenue"),
      ordersToday: num(data, "ordersToday"),
      monthlyRevenue: recordList(data.monthlyRevenue).map((item) => ({
        year: num(item, "year"),
        month: num(item, "month"),
        revenue: num(item, "revenue"),
      })),
      bestSellingProducts: recordList(data.bestSellingProducts).map((item) => ({
        productId: num(item, "productId"),
        title: str(item, "title"),
        quantitySold: num(item, "quantitySold"),
        revenue: num(item, "revenue"),
      })),
      recentOrders: recordList(data.recentOrders).map((item) => ({
        id: num(item, "id"),
        totalAmount: num(item, "totalAmount"),
        status: num(item, "status"),
        createdAt: str(item, "createdAt"),
      })),
    };
  },
};
