import { settingsService } from "@/services/settingsService";
import { useQuery } from "@tanstack/react-query";

export const useGeneralSettings = () =>
  useQuery({
    queryKey: ["settings", "general"],
    queryFn: settingsService.getGeneralSettings,
    staleTime: 5 * 60 * 1000,
  });
