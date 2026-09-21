export interface FileStoreItem {
  id: number;
  filePath: string;
  fileStoreCategory: number;
  isActive: boolean;
}

export const getFileUrl = (path: string) => {
  if (!path) {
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

    return res.json();
  },

  // حذف
  deleteFile: async (id: number) => {
    const res = await fetch(`/api/FileStore/${id}`, {
      method: "DELETE",
    });
    return res.json();
  },
};
