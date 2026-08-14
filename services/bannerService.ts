import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

export interface Banner {
  id: number;
  image: string;
  category: number;
  createdAt: string;
  updatedAt: string;
}

export const bannerService = {
  // دریافت لیست بنرها
  getBanners: async (): Promise<Banner[]> => {
    const response = await axios.get(`${API_URL}/Banner`);
    return response.data;
  },

  // آپلود بنر جدید
  uploadBanner: async (data: {
    file: File;
    category: number;
  }): Promise<Banner> => {
    const formData = new FormData();
    formData.append("file", data.file);
    formData.append("category", String(data.category));

    const response = await axios.post(`${API_URL}/Banner`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // حذف بنر
  deleteBanner: async (id: number): Promise<void> => {
    await axios.delete(`${API_URL}/Banner/${id}`);
  },
};
