import type { BannerPayload } from "./schema";

type BannerFormValues = BannerPayload;

interface BannerImageReference {
  url?: string | null;
  fileId?: number | null;
}

interface Banner {
  id: number;
  title?: string | null;
  description?: string | null;
  image?: BannerImageReference | string | null;
  url?: string | null;
  order?: number;
  startDate?: string | null;
  endDate?: string | null;
  type?: number;
  status?: boolean;
}

const BANNER_TYPE_OPTIONS = [
  { value: 0, label: "متفرقه" },
  { value: 1, label: "تاپ بار" },
  { value: 2, label: "بنر اسلایدر" },
] as const;

function getBannerTypeLabel(type?: number | null) {
  return (
    BANNER_TYPE_OPTIONS.find((option) => option.value === type)?.label ??
    "متفرقه"
  );
}

export type { Banner, BannerFormValues, BannerImageReference };
export { BANNER_TYPE_OPTIONS, getBannerTypeLabel };
