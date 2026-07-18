import z from "zod";
import { loginSchema } from "./schema";

type LoginPayload = z.infer<typeof loginSchema>;

interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: "customer" | "admin";
}

interface LoginResult {
  user: AuthUser;
}

export type { AuthUser, LoginPayload, LoginResult };
