import z from "zod";

const productFeatureSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "عنوان ویژگی باید حداقل ۲ کاراکتر باشد")
    .max(150, "عنوان ویژگی نمی‌تواند بیشتر از ۱۵۰ کاراکتر باشد"),
});

type ProductFeaturePayload = z.output<typeof productFeatureSchema>;

export { productFeatureSchema };
export type { ProductFeaturePayload };
