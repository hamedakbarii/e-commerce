import z from "zod";

const loginSchema = z.object({
  userName: z.string().trim().min(1, "نام کاربری یا شماره موبایل الزامی است"),
  password: z.string().min(1, "رمز عبور الزامی است"),
});

export { loginSchema };
