export interface MegaMenuChild {
  id: number;
  parentId?: number;
  title: string;
  urlName: string;
  icon?: string | null;
}

export interface MegaMenuCategory {
  id: number;
  title: string;
  urlName: string;
  icon?: string | null;
  children: MegaMenuChild[];
}

function normalize(response: unknown): MegaMenuCategory[] {
  if (!response || typeof response !== "object") return [];

  const result = response as { data?: unknown };
  const list = Array.isArray(response)
    ? response
    : Array.isArray(result.data)
      ? result.data
      : [];

  return list
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object",
    )
    .map((item) => ({
      id: Number(item.id),
      title: String(item.title ?? ""),
      urlName: String(item.urlName ?? ""),
      icon: typeof item.icon === "string" ? item.icon : null,
      children: Array.isArray(item.children)
        ? item.children
            .filter(
              (child): child is Record<string, unknown> =>
                Boolean(child) && typeof child === "object",
            )
            .map((child) => ({
              id: Number(child.id),
              parentId:
                child.parentId === undefined ? undefined : Number(child.parentId),
              title: String(child.title ?? ""),
              urlName: String(child.urlName ?? ""),
              icon: typeof child.icon === "string" ? child.icon : null,
            }))
        : [],
    }))
    .filter((category) => category.title.length > 0);
}

export const megaMenuService = {
  getMegaMenu: async (): Promise<MegaMenuCategory[]> => {
    const response = await fetch("/api/Category/MegaMenu");

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new Error(
        body?.error || body?.message || "خطا در دریافت منوی دسته‌بندی‌ها",
      );
    }

    return normalize(await response.json());
  },
};
