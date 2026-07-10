import type { CreateCategoryPayload } from "@/app/admin/categories/types";
import { categoryService } from "@/services/categoryService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useCategories = () =>
  useQuery({
    queryKey: ["categories"],
    queryFn: categoryService.getCategories,
  });

export const useCreateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (category: CreateCategoryPayload) =>
      categoryService.createCategory(category),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["categories"] }),
  });
};
