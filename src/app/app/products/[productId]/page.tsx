import { Suspense } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { z } from "zod";

import { getCurrentPrincipal } from "@/lib/auth/current-user";
import { WorkspaceHeader } from "@/components/app/workspace-header";
import { getCompanyContext } from "@/modules/companies/services/company-context.service";
import { findCompanyProduct } from "@/modules/products/services/product.service";

const productIdSchema = z.uuid();

export default function ProductDetailsPage({ params }: PageProps<"/app/products/[productId]">) {
  return <Suspense fallback={<main className="workspace-page"><div className="site-container workspace-content">Loading product…</div></main>}><ProductDetails params={params} /></Suspense>;
}

async function ProductDetails({ params }: { params: Promise<{ productId: string }> }) {
  await connection();
  const principal = await getCurrentPrincipal();
  if (!principal) redirect("/login");
  const { productId: rawProductId } = await params;
  const parsedId = productIdSchema.safeParse(rawProductId);
  if (!parsedId.success) notFound();

  const context = await getCompanyContext();
  if (context.status !== "ready") {
    return <main className="workspace-page"><WorkspaceHeader companyName="Workspace" fullName={principal.user.fullName} /><section className="site-container workspace-content"><div className="workspace-alert"><span className="eyebrow">Workspace access</span><h1>Company workspace unavailable</h1><p>Your account must have exactly one company membership to view product details.</p></div></section></main>;
  }

  const product = await findCompanyProduct(context.company.id, parsedId.data);
  if (!product) notFound();

  return <main className="workspace-page">
    <WorkspaceHeader companyName={context.company.name} fullName={context.user.fullName} />
    <section className="site-container workspace-content product-detail-content">
      <Link className="workspace-back-link" href="/app">← All products</Link>
      <article className="product-detail-card">
        <div className="product-detail-mark" aria-hidden="true">{product.name.slice(0, 1).toUpperCase()}</div>
        <span className="eyebrow">PRODUCT SPACE <span className="eyebrow-dot" /></span>
        <h1>{product.name}</h1>
        <p className="product-detail-description">{product.description || "No description has been added yet."}</p>
        <div className="product-detail-meta"><span>Company</span><strong>{context.company.name}</strong><span>Created</span><strong><time dateTime={product.createdAt.toISOString()}>{new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(product.createdAt)}</time></strong></div>
      </article>
    </section>
  </main>;
}
