import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboardService";

export const useAdminDashboard = (months = 5, recentOrders = 5) =>
  useQuery({
    queryKey: ["admin-dashboard", months, recentOrders],
    queryFn: () => dashboardService.getDashboard(months, recentOrders),
    retry: false,
  });
