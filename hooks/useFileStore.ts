import { useQuery } from "@tanstack/react-query";
import { fileStore, FileStoreItem } from "@/services/fileStoreService";

export const useFileStoreBanners = (category: number) =>
  useQuery({
    queryKey: ["file-store", category],
    queryFn: async () => {
      const res = await fileStore.getFiles();
      const list: FileStoreItem[] = res?.data?.list ?? [];
      return list.filter((item) => item.fileStoreCategory === category);
    },
    staleTime: 60_000,
  });