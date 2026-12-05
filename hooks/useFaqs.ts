import { faqService, type FaqRequest } from "@/services/faqService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useFaqs = () =>
  useQuery({
    queryKey: ["faqs"],
    queryFn: faqService.getFaqs,
  });

export const useCreateFaq = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: FaqRequest) => faqService.createFaq(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["faqs"] }),
  });
};

export const useUpdateFaq = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: FaqRequest }) =>
      faqService.updateFaq(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["faqs"] }),
  });
};

export const useDeleteFaq = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => faqService.deleteFaq(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["faqs"] }),
  });
};
