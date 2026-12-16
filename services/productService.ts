import type {
  CreateProductPayload,
  ProductFormValues,
} from "@/app/admin/products/types";

async function getErrorMessage(response: Response) {
  const body = await response.json().catch(() => null);

  return body?.error || body?.message || "خطا در ارتباط با سرور";
}

function readReference(value: unknown) {
  if (typeof value === "string") {
    return { url: value, fileId: null };
  }

  if (value && typeof value === "object") {
    const reference = value as Record<string, unknown>;
    const rawId = reference.fileId;

    return {
      url: typeof reference.url === "string" ? reference.url : "",
      fileId:
        rawId !== null && rawId !== undefined && Number.isFinite(Number(rawId))
          ? Number(rawId)
          : null,
    };
  }

  return { url: "", fileId: null };
}

function readIds(value: unknown) {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item) => {
    if (typeof item === "number") {
      return Number.isInteger(item) && item > 0 ? [item] : [];
    }
    if (item && typeof item === "object") {
      const id = Number((item as Record<string, unknown>).id);
      return Number.isInteger(id) && id > 0 ? [id] : [];
    }
    return [];
  });
}

export function toProductFormValues(response: unknown): ProductFormValues {
  const root = (response ?? {}) as Record<string, unknown>;
  const product = ((root.data ?? root) ?? {}) as Record<string, unknown>;

  const galleries = Array.isArray(product.productGalleries)
    ? product.productGalleries
    : [];
  const features = Array.isArray(product.productFeatures)
    ? product.productFeatures
    : [];

  return {
    title: typeof product.title === "string" ? product.title : "",
    code: typeof product.code === "string" ? product.code : "",
    price: Number(product.price) || 0,
    shortDescription:
      typeof product.shortDescription === "string" ? product.shortDescription : "",
    description:
      typeof product.description === "string" ? product.description : "",
    image: readReference(product.image).url,
    imageFileId: readReference(product.image).fileId,
    productGalleries: galleries.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const gallery = item as Record<string, unknown>;
      const reference = readReference(gallery.image ?? gallery.imageName);

      return [
        {
          displayPriority: Number(gallery.displayPriority) || 0,
          imageName: reference.url,
          imageFileId: reference.fileId,
        },
      ];
    }),
    productFeatures: features.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const feature = item as Record<string, unknown>;

      return [
        {
          productFeaturesCategoryId:
            Number(
              feature.productFeaturesCategoryId ??
                feature.featuresCategoryId ??
                feature.categoryId,
            ) || 1,
          productFeaturesId:
            Number(feature.productFeaturesId ?? feature.featuresId ?? feature.id) ||
            1,
          featureValue:
            typeof feature.featureValue === "string"
              ? feature.featureValue
              : typeof feature.value === "string"
                ? feature.value
                : "",
        },
      ];
    }),
    colorsIds: readIds(product.colors ?? product.productColors),
    categoriesIds: readIds(product.categories),
    brandsIds: readIds(product.brands),
  };
}

export const productService = {
  getProducts: async () => {
    const response = await fetch("/api/product");

    if (!response.ok) {
      throw new Error("خطا در دریافت محصولات");
    }

    return response.json();
  },
  getProduct: async (id: number) => {
    const response = await fetch(`/api/product/${id}`);

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },
  createProduct: async (product: CreateProductPayload) => {
    const response = await fetch("/api/product", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },
  updateProduct: async (product: ProductFormValues & { id: number }) => {
    const response = await fetch(`/api/product/${product.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json();
  },
};
