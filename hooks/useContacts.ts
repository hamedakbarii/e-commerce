import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { contactService } from "@/services/contactService";

export const useAdminContacts = () =>
  useQuery({
    queryKey: ["admin-contacts"],
    queryFn: contactService.getAdminMessages,
    retry: false,
  });

export const useSubmitContact = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: contactService.submit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-contacts"] });
    },
  });
};
