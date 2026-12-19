import { settingsService } from "@/services/settingsService";
import type { GeneralSettings } from "@/services/settingsService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useGeneralSettings = () =>
  useQuery({
    queryKey: ["settings", "general"],
    queryFn: settingsService.getGeneralSettings,
    staleTime: 5 * 60 * 1000,
  });

export const useUpdateGeneralSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: GeneralSettings) =>
      settingsService.updateGeneralSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "general"] });
    },
  });
};
