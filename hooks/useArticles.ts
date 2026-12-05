import { articleService, type ArticleQuery } from "@/services/articleService";
import { useQuery } from "@tanstack/react-query";

export const useArticles = (params: ArticleQuery = {}) =>
  useQuery({
    queryKey: ["articles", params],
    queryFn: () => articleService.getArticles(params),
  });

export const useArticle = (slug: string) =>
  useQuery({
    queryKey: ["articles", "detail", slug],
    queryFn: () => articleService.getArticle(slug),
    enabled: Boolean(slug),
  });
