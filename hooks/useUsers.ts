import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  userService,
  type AdminUserListParams,
} from "@/services/userService";

export const useAdminUsers = (params: AdminUserListParams) =>
  useQuery({
    queryKey: ["admin-users", params],
    queryFn: () => userService.getAdminUsers(params),
    placeholderData: keepPreviousData,
    retry: false,
  });
