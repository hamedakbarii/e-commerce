import z from "zod";
import { formSchema } from "./schema";

type ProductFormValues = z.infer<typeof formSchema>;
type CreateProductPayload = ProductFormValues;

export type { CreateProductPayload, ProductFormValues };
