import type { ProductFeaturePayload } from "./schema";

interface ProductFeature {
  id: number;
  title: string;
  status?: boolean;
}

type ProductFeatureFormValues = ProductFeaturePayload;

export type { ProductFeature, ProductFeatureFormValues };
