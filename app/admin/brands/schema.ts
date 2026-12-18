import z from "zod";

const urlNamePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const brandSchema = z.object({
  parentId: z.number().int().min(0, "برند والد معتبر نیست"),
  title: z
    .string()
    .trim()
    .min(2, "عنوان باید حداقل ۲ کاراکتر باشد")
    .max(100, "عنوان نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد"),
  imageUrl: z.string().trim(),
  imageFileId: z.number().int().positive().nullable(),
  urlName: z
    .string()
    .trim()
    .min(1, "نام آدرس الزامی است")
    .max(100, "نام آدرس نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد")
    .regex(
      urlNamePattern,
      "نام آدرس فقط می‌تواند شامل حروف انگلیسی کوچک، عدد و خط تیره باشد",
    ),
  icon: z.string().trim(),
});

type BrandPayload = z.output<typeof brandSchema>;

function toBrandApiPayload(payload: BrandPayload) {
  const url = payload.imageUrl || null;
  const fileId = payload.imageFileId ?? null;
  const hasImage = Boolean(url) || fileId !== null;

  return {
    parentId: payload.parentId > 0 ? payload.parentId : null,
    title: payload.title,
    image: hasImage ? { url, fileId } : null,
    urlName: payload.urlName,
    icon: payload.icon || null,
  };
}

export { brandSchema, toBrandApiPayload, urlNamePattern };
export type { BrandPayload };
