import z from "zod";

const companySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "نام شرکت باید حداقل ۲ کاراکتر باشد")
    .max(150, "نام شرکت نمی‌تواند بیشتر از ۱۵۰ کاراکتر باشد"),
  imageUrl: z.string().trim(),
  imageFileId: z.number().int().positive().nullable(),
});

type CompanyPayload = z.output<typeof companySchema>;

function toCompanyApiPayload(payload: CompanyPayload) {
  const url = payload.imageUrl || null;
  const fileId = payload.imageFileId ?? null;
  const hasImage = Boolean(url) || fileId !== null;

  return {
    name: payload.name,
    image: hasImage ? { url, fileId } : null,
  };
}

export { companySchema, toCompanyApiPayload };
export type { CompanyPayload };
