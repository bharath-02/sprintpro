import "server-only";

import { getSequelize } from "@/lib/db/sequelize";
import { Product } from "@/lib/db/models";
import type { ValidCreateProduct } from "@/modules/products/validation/product.schema";

export type ProductSummary = { id: string; name: string; description: string | null; createdAt: Date };

function toSummary(product: Product): ProductSummary {
  return { id: product.id, name: product.name, description: product.description, createdAt: product.createdAt };
}

export async function listCompanyProducts(companyId: string): Promise<ProductSummary[]> {
  getSequelize();
  const products = await Product.findAll({ where: { companyId }, order: [["createdAt", "DESC"], ["name", "ASC"]] });
  return products.map(toSummary);
}

export async function findCompanyProduct(companyId: string, productId: string): Promise<ProductSummary | null> {
  getSequelize();
  const product = await Product.findOne({ where: { id: productId, companyId } });
  return product ? toSummary(product) : null;
}

export async function createCompanyProduct(companyId: string, input: ValidCreateProduct): Promise<ProductSummary> {
  getSequelize();
  const product = await Product.create({ companyId, ...input });
  return toSummary(product);
}

