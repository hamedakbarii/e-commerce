import z from "zod";

const categorySchema = z.object({
  parentId: z.number().int().min(0, "دسته‌بندی والد معتبر نیست"),
  title: z
    .string()
    .trim()
    .min(2, "عنوان باید حداقل ۲ کاراکتر باشد")
    .max(100, "عنوان نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد"),
  image: z.string().trim(),
  imageFileId: z.number().int().positive().nullable().optional(),
  urlName: z
    .string()
    .trim()
    .min(1, "نام آدرس الزامی است")
    .max(100, "نام آدرس نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "نام آدرس فقط می‌تواند شامل حروف انگلیسی کوچک، عدد و خط تیره باشد",
    ),
  icon: z.string().trim(),
});

type CategoryPayload = z.output<typeof categorySchema>;

function toCategoryApiPayload(payload: CategoryPayload) {
  const imageUrl = payload.image || null;
  const fileId = payload.imageFileId ?? null;
  const hasImage = Boolean(imageUrl) || fileId !== null;

  return {
    parentId: payload.parentId > 0 ? payload.parentId : null,
    title: payload.title,
    image: hasImage ? { url: imageUrl, fileId } : null,
    urlName: payload.urlName,
    icon: payload.icon || null,
  };
}

export { categorySchema, toCategoryApiPayload };
export type { CategoryPayload };
