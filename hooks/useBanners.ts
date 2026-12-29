import type { BannerFormValues } from "@/app/admin/banner/types";
import {
  bannerService,
  extractBanners,
  type BannerListParams,
} from "@/services/bannerService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useInvalidateBanners() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: ["banners"] });
    queryClient.invalidateQueries({ queryKey: ["banner"] });
  };
}

export const useBanners = (params?: BannerListParams) =>
  useQuery({
    queryKey: ["banners", params],
    queryFn: async () => {
      const response = await bannerService.getBanners(params);
      return extractBanners(response);
    },
    staleTime: 60_000,
  });

export const useCreateBanner = () => {
  const invalidate = useInvalidateBanners();

  return useMutation({
    mutationFn: (payload: BannerFormValues) =>
      bannerService.createBanner(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateBanner = () => {
  const invalidate = useInvalidateBanners();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: BannerFormValues;
    }) => bannerService.updateBanner(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteBanner = () => {
  const invalidate = useInvalidateBanners();

  return useMutation({
    mutationFn: (id: number) => bannerService.deleteBanner(id),
    onSuccess: invalidate,
  });
};

export const useToggleBanner = () => {
  const invalidate = useInvalidateBanners();

  return useMutation({
    mutationFn: (id: number) => bannerService.toggleBanner(id),
    onSuccess: invalidate,
  });
};
