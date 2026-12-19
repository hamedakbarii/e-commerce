import type { ColorPayload } from "./schema";

interface Color {
  id: number;
  colorName: string;
  colorCode: string;
  status?: boolean;
}

type ColorFormValues = ColorPayload;

export type { Color, ColorFormValues };
