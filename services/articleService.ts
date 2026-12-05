export interface FileReference {
  url: string | null;
  fileId: number | null;
}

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
  content?: string | null;
  image: FileReference | string | null;
  categories: ArticleCategory[];
  createdAt: string;
  publishedAt: string | null;
  isPublish: boolean;
  authorName: string;
  authorId?: number;
}

export interface ArticleRequest {
  title: string;
  slug: string;
  shortDescription: string;
  content: string;
  image: FileReference | null;
  categoryIds: number[];
  publishedAt: string | null;
  isPublish: boolean;
  authorName: string;
}

export interface PaginatedResponse<T> {
  list: T[];
  pagination: {
    totalCount: number;
    totalPages: number;
    pageNumber: number;
    pageSize: number;
  };
  extraData: unknown;
}

interface ApiEnvelope<T> {
  message: string | null;
  errors: string[];
  statusCode: number;
  data: T;
}

export interface ArticleListParams {
  Q?: string;
  CategoryId?: number;
  PageNumber?: number;
  PageSize?: number;
}

function buildQuery(params?: ArticleListParams) {
  if (!params) return "";

  const searchParams = new URLSearchParams();

  if (params.Q) searchParams.set("Q", params.Q);
  if (params.CategoryId) searchParams.set("CategoryId", String(params.CategoryId));
  if (params.PageNumber) searchParams.set("PageNumber", String(params.PageNumber));
  if (params.PageSize) searchParams.set("PageSize", String(params.PageSize));

  const query = searchParams.toString();

  return query ? `?${query}` : "";
}

async function getErrorMessage(response: Response) {
  const body = await response.json().catch(() => null);

  return body?.error || body?.message || "خطا در ارتباط با سرور";
}

function unwrap<T>(result: ApiEnvelope<T> | T | null): T | null {
  if (result && typeof result === "object" && "data" in result) {
    return (result as ApiEnvelope<T>).data ?? null;
  }

  return (result as T | null) ?? null;
}

export function getArticleImageUrl(image: Article["image"]): string {
  if (!image) return "";

  if (typeof image === "string") {
    if (image.startsWith("http")) return image;

    const segments = image
      .split("/")
      .filter(Boolean)
      .map((segment) => encodeURIComponent(segment));

    return `/api/FileStore/file/${segments.join("/")}`;
  }

  const url = image.url?.trim();

  if (!url) return "";

  if (url.startsWith("http")) return url;

  const segments = url
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment));

  return `/api/FileStore/file/${segments.join("/")}`;
}

export const articleService = {
  getArticles: async (
    params?: ArticleListParams,
  ): Promise<PaginatedResponse<Article> | null> => {
    const response = await fetch(`/api/Articles${buildQuery(params)}`);

    if (!response.ok) throw new Error(await getErrorMessage(response));

    const result = await response.json();

    return unwrap<PaginatedResponse<Article>>(result);
  },

  getArticleBySlug: async (slug: string): Promise<Article | null> => {
    const response = await fetch(`/api/Articles/${encodeURIComponent(slug)}`);

    if (!response.ok) throw new Error(await getErrorMessage(response));

    const result = await response.json();

    return unwrap<Article>(result);
  },

  getAdminArticles: async (
    params?: ArticleListParams,
  ): Promise<PaginatedResponse<Article> | null> => {
    const response = await fetch(`/api/Articles/Admin${buildQuery(params)}`);

    if (!response.ok) throw new Error(await getErrorMessage(response));

    const result = await response.json();

    return unwrap<PaginatedResponse<Article>>(result);
  },

  getAdminArticle: async (id: number): Promise<Article | null> => {
    const response = await fetch(`/api/Articles/Admin/${id}`);

    if (!response.ok) throw new Error(await getErrorMessage(response));

    const result = await response.json();

    return unwrap<Article>(result);
  },

  createArticle: async (payload: ArticleRequest) => {
    const response = await fetch("/api/Articles/Admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error(await getErrorMessage(response));

    return response.json().catch(() => null);
  },

  updateArticle: async (id: number, payload: ArticleRequest) => {
    const response = await fetch(`/api/Articles/Admin/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error(await getErrorMessage(response));

    return response.json().catch(() => null);
  },

  deleteArticle: async (id: number) => {
    const response = await fetch(`/api/Articles/Admin/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) throw new Error(await getErrorMessage(response));

    return response.json().catch(() => null);
  },
};
