import { settingsService } from "@/services/settingsService";
import type { FooterSettings } from "@/services/settingsService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useFooterSettings = () =>
  useQuery({
    queryKey: ["settings", "footer"],
    queryFn: settingsService.getFooterSettings,
    staleTime: 5 * 60 * 1000,
  });

export const useUpdateFooterSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: FooterSettings) =>
      settingsService.updateFooterSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "footer"] });
    },
  });
};
