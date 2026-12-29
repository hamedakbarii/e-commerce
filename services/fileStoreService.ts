export interface FileStoreItem {
  id: number;
  filePath: string;
  fileStoreCategory: number;
  isActive: boolean;
}

/**
 * Some APIs return a file as `{ url, fileId }` instead of a plain string, and
 * placeholder data can be `null`/a number. Normalize every shape here so a
 * bad image value can never crash a page while rendering.
 */
export const getFileUrl = (value: unknown) => {
  let path = value;

  if (path && typeof path === "object") {
    const reference = path as {
      url?: unknown;
      filePath?: unknown;
      path?: unknown;
    };
    path = reference.url ?? reference.filePath ?? reference.path;
  }

  if (typeof path !== "string" || !path) {
    return "";
  }

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const segments = path
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment));

  return `/api/FileStore/file/${segments.join("/")}`;
};

function extractUploadErrorMessage(data: unknown) {
  if (!data || typeof data !== "object") return null;

  const body = data as {
    message?: unknown;
    errors?: unknown;
    error?: unknown;
  };

  if (Array.isArray(body.errors)) {
    const messages = body.errors
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item && typeof item === "object") {
          const message = (item as { message?: unknown }).message;
          return typeof message === "string" ? message.trim() : "";
        }
        return "";
      })
      .filter(Boolean);

    if (messages.length > 0) return messages.join(" | ");
  }

  if (typeof body.message === "string" && body.message.trim()) {
    return body.message.trim();
  }

  if (typeof body.error === "string" && body.error.trim()) {
    return body.error.trim();
  }

  return null;
}

export const fileStore = {
  // دریافت لیست
  getFiles: async () => {
    const res = await fetch("/api/FileStore");
    return res.json();
  },

  // آپلود
  upload: async ({ file, category }: { file: File; category: number }) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", String(category));

    const res = await fetch("/api/FileStore", {
      method: "POST",
      body: formData,
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      throw new Error(extractUploadErrorMessage(data) ?? "خطا در آپلود فایل");
    }

    return data;
  },

  // حذف
  deleteFile: async (id: number) => {
    const res = await fetch(`/api/FileStore/${id}`, {
      method: "DELETE",
    });
    return res.json();
  },
};
