import z from "zod";

export const loginSchema = z.object({
  userName: z.string().trim().min(1, "نام کاربری یا شماره موبایل الزامی است"),
  password: z.string().min(1, "رمز عبور الزامی است"),
});

export type LoginPayload = z.infer<typeof loginSchema>;

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: "customer" | "admin";
}

export interface LoginResult {
  user: AuthUser;
}
