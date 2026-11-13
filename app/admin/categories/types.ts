import z from "zod";
import { categorySchema } from "./schema";

type CreateCategoryPayload = z.infer<typeof categorySchema>;

interface Category extends CreateCategoryPayload {
  id: number;
  status?: boolean;
}

export type { Category, CreateCategoryPayload };
