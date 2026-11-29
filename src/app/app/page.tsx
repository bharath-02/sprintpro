import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import Link from "next/link";

import { getCurrentPrincipal } from "@/lib/auth/current-user";
import { CreateProductForm } from "@/components/app/create-product-form";
import { ProductCard } from "@/components/app/product-card";
import { WorkspaceHeader } from "@/components/app/workspace-header";
import { getCompanyContext } from "@/modules/companies/services/company-context.service";
import { listCompanyProducts } from "@/modules/products/services/product.service";

export default function AppEntryPage() {
  return <Suspense fallback={<main><p>Loading your workspace…</p></main>}><AuthenticatedEntry /></Suspense>;
}

async function AuthenticatedEntry() {
  await connection();
  const principal = await getCurrentPrincipal();
  if (!principal) redirect("/login");
  const context = await getCompanyContext();

  if (context.status !== "ready") {
    const messages = {
      "no-membership": "Your account is not connected to a company workspace yet. Contact your workspace owner for help.",
      "multiple-memberships": "Your account has more than one company membership. SprintPro currently supports one company per user.",
      "company-missing": "Your company workspace could not be found. Contact support for help.",
    };
    return <main className="workspace-page"><WorkspaceHeader companyName="Workspace" fullName={principal.user.fullName} /><section className="site-container workspace-content"><div className="workspace-alert"><span className="eyebrow">Workspace access</span><h1>We couldn’t load your company</h1><p>{messages[context.status]}</p></div></section></main>;
  }

  const products = await listCompanyProducts(context.company.id);
  const canCreate = context.role === "OWNER" || context.role === "ADMIN";

  return <main className="workspace-page">
    <WorkspaceHeader companyName={context.company.name} fullName={context.user.fullName} />
    <section className="site-container workspace-content">
      <div className="workspace-welcome">
        <div className="workspace-welcome-copy"><span className="eyebrow"><span className="eyebrow-dot" /> COMPANY WORKSPACE</span><h1>Welcome back, {context.user.fullName.split(" ")[0]}.</h1><p>Here’s what’s moving across <strong>{context.company.name}</strong>.</p></div>
        {canCreate && <a className="button button-primary button-large" href="#create-product">Create product <span aria-hidden="true">＋</span></a>}
      </div>
      <div className="workspace-section-heading"><div><span className="eyebrow">YOUR PORTFOLIO</span><h2>Products <span className="workspace-count">{products.length.toString().padStart(2, "0")}</span></h2></div><p>Product spaces for teams, priorities and delivery.</p></div>
      {products.length > 0 ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="workspace-empty"><div className="empty-orbit" aria-hidden="true">✳</div><span className="eyebrow">A FRESH START</span><h3>Your product portfolio starts here</h3><p>Create a product space to bring its team and work into focus.</p>{canCreate ? <a className="button button-primary button-large" href="#create-product">Create your first product <span aria-hidden="true">→</span></a> : <p className="workspace-empty-note">A company owner or admin can create the first product.</p>}</div>}
      {canCreate && <section className="create-product-panel" id="create-product"><div className="create-panel-copy"><span className="eyebrow">GET STARTED</span><h2>Create a product</h2><p>Give your team a focused home for planning and delivery.</p></div><CreateProductForm /></section>}
      {products.length > 0 && <p className="workspace-footer-note"><Link href="#create-product">Add another product</Link> when you’re ready.</p>}
    </section>
  </main>;
}
