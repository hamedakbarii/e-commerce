import z from "zod";
import { categorySchema } from "./schema";

type CreateCategoryPayload = z.infer<typeof categorySchema>;

interface Category extends CreateCategoryPayload {
  id: number;
}

export type { Category, CreateCategoryPayload };
