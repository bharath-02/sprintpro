"use server";

import { UniqueConstraintError } from "sequelize";
import { redirect } from "next/navigation";

import { requireCompanyRole } from "@/lib/auth/authorization";
import { getCompanyContext } from "@/modules/companies/services/company-context.service";
import type { ProductActionState } from "@/modules/products/action-state";
import { createCompanyProduct } from "@/modules/products/services/product.service";
import { createProductSchema } from "@/modules/products/validation/product.schema";

export async function createProductAction(_previous: ProductActionState, formData: FormData): Promise<ProductActionState> {
  const context = await getCompanyContext();
  if (context.status !== "ready") throw new Error(`Cannot create product: company context is ${context.status}.`);
  await requireCompanyRole(context.company.id, ["OWNER", "ADMIN"]);

  const parsed = createProductSchema.safeParse({ name: formData.get("name"), description: formData.get("description") ?? undefined });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { status: "invalid", fieldErrors };
  }

  try {
    const product = await createCompanyProduct(context.company.id, parsed.data);
    redirect(`/app/products/${product.id}`);
  } catch (error) {
    if (error instanceof UniqueConstraintError) return { status: "duplicate", fieldErrors: { name: "A product with this name already exists in your company." } };
    throw error;
  }
}
