import type { ProductFeatureFormValues } from "@/app/admin/product-features/types";
import { productFeatureService } from "@/services/productFeatureService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useInvalidateProductFeatures() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: ["product-features"] });
    queryClient.invalidateQueries({ queryKey: ["product-feature-options"] });
  };
}

export const useProductFeatures = () =>
  useQuery({
    queryKey: ["product-features"],
    queryFn: () => productFeatureService.getProductFeatures(),
  });

export const useProductFeatureOptions = () =>
  useQuery({
    queryKey: ["product-feature-options"],
    queryFn: () => productFeatureService.getProductFeatureOptions(),
    staleTime: 5 * 60 * 1000,
  });

export const useCreateProductFeature = () => {
  const invalidate = useInvalidateProductFeatures();

  return useMutation({
    mutationFn: (payload: ProductFeatureFormValues) =>
      productFeatureService.createProductFeature(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateProductFeature = () => {
  const invalidate = useInvalidateProductFeatures();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: ProductFeatureFormValues;
    }) => productFeatureService.updateProductFeature(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteProductFeature = () => {
  const invalidate = useInvalidateProductFeatures();

  return useMutation({
    mutationFn: (id: number) =>
      productFeatureService.deleteProductFeature(id),
    onSuccess: invalidate,
  });
};

export const useToggleProductFeature = () => {
  const invalidate = useInvalidateProductFeatures();

  return useMutation({
    mutationFn: (id: number) =>
      productFeatureService.toggleProductFeature(id),
    onSuccess: invalidate,
  });
};
