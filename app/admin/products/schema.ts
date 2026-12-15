import z from "zod";

const idSchema = z.number().int().positive("شناسه باید بیشتر از صفر باشد");

// مسیر برگشتی از آپلود می‌تواند مطلق، `/...` یا `uploads/...` باشد.
const imageUrlSchema = z.string();

const formSchema = z.object({
  title: z
    .string()
    .min(3, "نام محصول حداقل ۳ کاراکتر باید باشد")
    .max(100, "نام محصول حداکثر ۱۰۰ کاراکتر باید باشد"),
  code: z
    .string()
    .min(2, "کد محصول حداقل ۲ کاراکتر باید باشد")
    .max(20, "کد محصول حداکثر ۲۰ کاراکتر باید باشد"),
  price: z.number().positive("قیمت باید بیشتر از ۰ باشد"),
  shortDescription: z
    .string()
    .min(10, "توضیح کوتاه حداقل ۱۰ کاراکتر باید باشد")
    .max(200, "توضیح کوتاه حداکثر ۲۰۰ کاراکتر باید باشد"),
  description: z
    .string()
    .min(20, "توضیحات کامل حداقل ۲۰ کاراکتر باید باشد")
    .max(1000, "توضیحات کامل حداکثر ۱۰۰۰ کاراکتر باید باشد"),
  image: imageUrlSchema,
  imageFileId: z.number().int().nullable().optional(),
  productGalleries: z.array(
    z.object({
      displayPriority: z.number().int().min(0, "اولویت نمی‌تواند منفی باشد"),
      imageName: z.string().min(1, "نام یا آدرس تصویر الزامی است"),
      imageFileId: z.number().int().nullable().optional(),
    }),
  ),
  productFeatures: z.array(
    z.object({
      productFeaturesCategoryId: idSchema,
      productFeaturesId: idSchema,
      featureValue: z.string().min(1, "مقدار ویژگی الزامی است"),
    }),
  ),
  colorsIds: z.array(idSchema),
  categoriesIds: z.array(idSchema),
  brandsIds: z.array(idSchema),
});

export { formSchema };
