import {
  articleService,
  type ArticleListParams,
  type ArticleRequest,
} from "@/services/articleService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useArticles = (params?: ArticleListParams) =>
  useQuery({
    queryKey: ["articles", params ?? {}],
    queryFn: () => articleService.getArticles(params),
  });

export const useArticleBySlug = (slug: string) =>
  useQuery({
    queryKey: ["articles", "slug", slug],
    queryFn: () => articleService.getArticleBySlug(slug),
    enabled: Boolean(slug),
  });

export const useAdminArticles = (params?: ArticleListParams) =>
  useQuery({
    queryKey: ["admin-articles", params ?? {}],
    queryFn: () => articleService.getAdminArticles(params),
  });

export const useAdminArticle = (id: number) =>
  useQuery({
    queryKey: ["admin-articles", id],
    queryFn: () => articleService.getAdminArticle(id),
    enabled: Number.isInteger(id) && id > 0,
  });

export const useCreateArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ArticleRequest) =>
      articleService.createArticle(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-articles"] });
      queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
  });
};

export const useUpdateArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ArticleRequest }) =>
      articleService.updateArticle(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-articles"] });
      queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
  });
};

export const useDeleteArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => articleService.deleteArticle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-articles"] });
      queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
  });
};
