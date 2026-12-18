import z from "zod";

const colorCodePattern = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const colorSchema = z.object({
  colorName: z
    .string()
    .trim()
    .min(2, "نام رنگ باید حداقل ۲ کاراکتر باشد")
    .max(100, "نام رنگ نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد"),
  colorCode: z
    .string()
    .trim()
    .min(1, "کد رنگ الزامی است")
    .regex(colorCodePattern, "کد رنگ باید به صورت #RRGGBB باشد")
    .transform((value) => value.toUpperCase()),
});

type ColorPayload = z.output<typeof colorSchema>;

export { colorSchema, colorCodePattern };
export type { ColorPayload };
