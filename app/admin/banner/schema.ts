import z from "zod";

const dateString = z
  .string()
  .trim()
  .refine(
    (value) => !value || !Number.isNaN(Date.parse(value)),
    "تاریخ وارد شده معتبر نیست",
  );

const bannerSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "عنوان باید حداقل ۲ کاراکتر باشد")
      .max(200, "عنوان نمی‌تواند بیشتر از ۲۰۰ کاراکتر باشد"),
    description: z.string().trim(),
    imageUrl: z.string().trim().min(1, "تصویر بنر الزامی است"),
    imageFileId: z.number().int().positive().nullable(),
    url: z.string().trim(),
    order: z.coerce
      .number()
      .int("ترتیب باید عدد صحیح باشد")
      .min(0, "ترتیب نمی‌تواند منفی باشد"),
    startDate: dateString,
    endDate: dateString,
    type: z.coerce
      .number()
      .int("نوع بنر معتبر نیست")
      .min(0, "نوع بنر معتبر نیست")
      .max(2, "نوع بنر معتبر نیست"),
  })
  .superRefine((values, ctx) => {
    if (
      values.startDate &&
      values.endDate &&
      Date.parse(values.endDate) < Date.parse(values.startDate)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد",
      });
    }
  });

type BannerPayload = z.output<typeof bannerSchema>;

function toBannerApiPayload(payload: BannerPayload) {
  return {
    title: payload.title,
    description: payload.description || null,
    image: {
      url: payload.imageUrl || null,
      fileId: payload.imageFileId ?? null,
    },
    url: payload.url || null,
    order: payload.order,
    startDate: payload.startDate || null,
    endDate: payload.endDate || null,
    type: payload.type,
  };
}

export { bannerSchema, toBannerApiPayload };
export type { BannerPayload };
