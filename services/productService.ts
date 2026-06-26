export const productService = {
  getProducts: async () => {
    // حالا به جای API خارجی، به خودمون درخواست میدیم
    const response = await fetch("/api/product");

    if (!response.ok) {
      throw new Error("خطا در دریافت محصولات");
    }

    return response.json();
  },
};
