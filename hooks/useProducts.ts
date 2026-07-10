import { productService } from "@/services/productService";
import type { CreateProductPayload } from "@/app/admin/products/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useProducts = () => {
  return useQuery({
    queryKey: ["products"],
    queryFn: productService.getProducts,
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (product: CreateProductPayload) =>
      productService.createProduct(product),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });
};
