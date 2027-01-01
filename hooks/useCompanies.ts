import type { CompanyFormValues } from "@/app/admin/companies/types";
import { companyService } from "@/services/companyService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useInvalidateCompanies() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: ["companies"] });
    queryClient.invalidateQueries({ queryKey: ["company"] });
  };
}

export const useCompanies = () =>
  useQuery({
    queryKey: ["companies"],
    queryFn: () => companyService.getCompanies(),
  });

export const useCreateCompany = () => {
  const invalidate = useInvalidateCompanies();

  return useMutation({
    mutationFn: (payload: CompanyFormValues) =>
      companyService.createCompany(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateCompany = () => {
  const invalidate = useInvalidateCompanies();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: CompanyFormValues;
    }) => companyService.updateCompany(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteCompany = () => {
  const invalidate = useInvalidateCompanies();

  return useMutation({
    mutationFn: (id: number) => companyService.deleteCompany(id),
    onSuccess: invalidate,
  });
};
