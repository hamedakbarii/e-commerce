import { useQuery } from "@tanstack/react-query";
import { megaMenuService } from "@/services/megaMenuService";

export const useMegaMenu = () =>
  useQuery({
    queryKey: ["mega-menu"],
    queryFn: megaMenuService.getMegaMenu,
    staleTime: 5 * 60_000,
    retry: false,
  });
