import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().trim().min(1, "Enter a product name.").max(200, "Product names can be at most 200 characters."),
  description: z.string().trim().max(10_000, "Description is too long.").optional().transform((value) => value || null),
});

export type CreateProductInput = z.input<typeof createProductSchema>;
export type ValidCreateProduct = z.output<typeof createProductSchema>;
