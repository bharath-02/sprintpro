import Link from "next/link";

import type { ProductSummary } from "@/modules/products/services/product.service";

export function ProductCard({ product }: { product: ProductSummary }) {
  return (
    <Link className="product-card" href={`/app/products/${product.id}`}>
      <div className="product-card-top"><span className="product-card-icon" aria-hidden="true">{product.name.slice(0, 1).toUpperCase()}</span><span className="product-card-arrow" aria-hidden="true">↗</span></div>
      <h3>{product.name}</h3>
      <p className="product-card-description">{product.description || "A product space for your team and its work."}</p>
      <span className="product-card-date">Created {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(product.createdAt)}</span>
    </Link>
  );
}
