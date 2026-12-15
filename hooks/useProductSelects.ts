import { useQuery } from "@tanstack/react-query";

import { productSelectService } from "@/services/productSelectService";

export const useColorOptions = () =>
  useQuery({
    queryKey: ["color-options"],
    queryFn: productSelectService.getColors,
    staleTime: 5 * 60 * 1000,
  });

export const useBrandOptions = () =>
  useQuery({
    queryKey: ["brand-options"],
    queryFn: productSelectService.getBrands,
    staleTime: 5 * 60 * 1000,
  });
