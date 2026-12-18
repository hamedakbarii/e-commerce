import type { BrandPayload } from "./schema";

type BrandFormValues = BrandPayload;

interface BrandImageReference {
  url?: string | null;
  fileId?: number | null;
}

interface Brand {
  id: number;
  parentId: number | null;
  title: string;
  image: BrandImageReference | string | null;
  urlName: string;
  icon?: string | null;
  status?: boolean;
}

export type { Brand, BrandFormValues, BrandImageReference };
