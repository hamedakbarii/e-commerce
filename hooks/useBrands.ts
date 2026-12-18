import type { BrandFormValues } from "@/app/admin/brands/types";
import { brandService } from "@/services/brandService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useInvalidateBrands() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: ["brands"] });
    queryClient.invalidateQueries({ queryKey: ["brand-options"] });
  };
}

export const useBrands = () =>
  useQuery({
    queryKey: ["brands"],
    queryFn: () => brandService.getBrands(),
  });

export const useCreateBrand = () => {
  const invalidate = useInvalidateBrands();

  return useMutation({
    mutationFn: (payload: BrandFormValues) => brandService.createBrand(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateBrand = () => {
  const invalidate = useInvalidateBrands();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: BrandFormValues;
    }) => brandService.updateBrand(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteBrand = () => {
  const invalidate = useInvalidateBrands();

  return useMutation({
    mutationFn: (id: number) => brandService.deleteBrand(id),
    onSuccess: invalidate,
  });
};

export const useToggleBrand = () => {
  const invalidate = useInvalidateBrands();

  return useMutation({
    mutationFn: (id: number) => brandService.toggleBrand(id),
    onSuccess: invalidate,
  });
};
