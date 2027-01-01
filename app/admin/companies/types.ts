import type { CompanyPayload } from "./schema";

type CompanyFormValues = CompanyPayload;

interface CompanyImageReference {
  url?: string | null;
  fileId?: number | null;
}

interface Company {
  id: number;
  name: string;
  image?: CompanyImageReference | string | null;
}

export type { Company, CompanyFormValues, CompanyImageReference };
