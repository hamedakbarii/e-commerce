export interface ArticleCategory {
  categoryId: number;
  title: string;
  slug: string;
}

export interface Article {
  id: number;
  title: string;
  slug: string;
  shortDescription: string;
  image: string | null;
  categories: ArticleCategory[];
  createdAt: string;
  publishedAt: string | null;
  isPublish: boolean;
  authorName: string;
  authorId: number;
}

export interface ArticleDetails extends Article {
  content: string | null;
}

export interface ArticleQuery {
  q?: string;
  categoryId?: number;
  pageNumber?: number;
  pageSize?: number;
}

export function extractArticles(response: unknown): Article[] {
  if (Array.isArray(response)) return response as Article[];
  if (!response || typeof response !== "object") return [];

  const value = response as {
    list?: Article[];
    data?: Article[] | { list?: Article[] };
  };

  if (Array.isArray(value.data)) return value.data;
  if (value.data && Array.isArray(value.data.list)) return value.data.list;
  if (Array.isArray(value.list)) return value.list;

  return [];
}

export function extractArticle(response: unknown): ArticleDetails | null {
  if (!response || typeof response !== "object") return null;

  const value = response as {
    data?: ArticleDetails | { article?: ArticleDetails };
  };

  if (value.data && typeof value.data === "object") {
    if ("id" in value.data) return value.data as ArticleDetails;
    if ("article" in value.data && value.data.article) {
      return value.data.article;
    }
  }

  if ("id" in response) return response as ArticleDetails;

  return null;
}

async function getErrorMessage(response: Response) {
  const body = await response.json().catch(() => null);

  return body?.error || body?.message || "خطا در ارتباط با سرور";
}

function buildSearchParams(params: ArticleQuery) {
  const searchParams = new URLSearchParams();

  if (params.q) searchParams.set("Q", params.q);
  if (params.categoryId) searchParams.set("CategoryId", String(params.categoryId));
  if (params.pageNumber) searchParams.set("PageNumber", String(params.pageNumber));
  if (params.pageSize) searchParams.set("PageSize", String(params.pageSize));

  const query = searchParams.toString();

  return query ? `?${query}` : "";
}

export const articleService = {
  getArticles: async (params: ArticleQuery = {}) => {
    const response = await fetch(`/api/Articles${buildSearchParams(params)}`);

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },
  getArticle: async (slug: string) => {
    const response = await fetch(`/api/Articles/${encodeURIComponent(slug)}`);

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },
};
