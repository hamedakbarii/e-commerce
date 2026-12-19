import type { ColorFormValues } from "@/app/admin/colors/types";
import { colorService } from "@/services/colorService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useInvalidateColors() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: ["colors"] });
    queryClient.invalidateQueries({ queryKey: ["color-options"] });
  };
}

export const useColors = () =>
  useQuery({
    queryKey: ["colors"],
    queryFn: () => colorService.getColors(),
  });

export const useCreateColor = () => {
  const invalidate = useInvalidateColors();

  return useMutation({
    mutationFn: (payload: ColorFormValues) => colorService.createColor(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateColor = () => {
  const invalidate = useInvalidateColors();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: ColorFormValues;
    }) => colorService.updateColor(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteColor = () => {
  const invalidate = useInvalidateColors();

  return useMutation({
    mutationFn: (id: number) => colorService.deleteColor(id),
    onSuccess: invalidate,
  });
};

export const useToggleColor = () => {
  const invalidate = useInvalidateColors();

  return useMutation({
    mutationFn: (id: number) => colorService.toggleColor(id),
    onSuccess: invalidate,
  });
};
