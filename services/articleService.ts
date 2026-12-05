<<<<<<< HEAD
=======
export interface FileReference {
  url: string | null;
  fileId: number | null;
}

>>>>>>> ca6d9f1e323156b6570ecf11a5827566d8825a7c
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
<<<<<<< HEAD
  image: string | null;
=======
  content?: string;
  image: FileReference | string | null;
>>>>>>> ca6d9f1e323156b6570ecf11a5827566d8825a7c
  categories: ArticleCategory[];
  createdAt: string;
  publishedAt: string | null;
  isPublish: boolean;
  authorName: string;
<<<<<<< HEAD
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
=======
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
  const sp = new URLSearchParams();
  if (params.Q) sp.set("Q", params.Q);
  if (params.CategoryId) sp.set("CategoryId", String(params.CategoryId));
  if (params.PageNumber) sp.set("PageNumber", String(params.PageNumber));
  if (params.PageSize) sp.set("PageSize", String(params.PageSize));
  const q = sp.toString();
  return q ? `?${q}` : "";
>>>>>>> ca6d9f1e323156b6570ecf11a5827566d8825a7c
}

async function getErrorMessage(response: Response) {
  const body = await response.json().catch(() => null);
<<<<<<< HEAD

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
=======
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
    const segments = image.split("/").filter(Boolean).map((s) => encodeURIComponent(s));
    return `/api/FileStore/file/${segments.join("/")}`;
  }
  const url = image.url?.trim();
  if (!url) return "";
  if (url.startsWith("http")) return url;
  const segments = url.split("/").filter(Boolean).map((s) => encodeURIComponent(s));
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
>>>>>>> ca6d9f1e323156b6570ecf11a5827566d8825a7c
  },
};
