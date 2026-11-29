"use client";

import { useActionState } from "react";

import { createProductAction } from "@/app/actions/products";
import { INITIAL_PRODUCT_ACTION_STATE } from "@/modules/products/action-state";

export function CreateProductForm() {
  const [state, action, pending] = useActionState(createProductAction, INITIAL_PRODUCT_ACTION_STATE);

  return (
    <form action={action} className="workspace-form">
      <div className="workspace-form-field">
        <label htmlFor="product-name">Product name <span aria-hidden="true">*</span></label>
        <input id="product-name" name="name" required maxLength={200} placeholder="For example, BGOF" aria-describedby={state.fieldErrors?.name ? "product-name-error" : undefined} />
        {state.fieldErrors?.name && <p className="form-error-summary" id="product-name-error">{state.fieldErrors.name}</p>}
      </div>

      <div className="workspace-form-field">
        <label htmlFor="product-description">Description <span className="workspace-optional">Optional</span></label>
        <textarea id="product-description" name="description" rows={4} maxLength={10_000} placeholder="What does this product help your team deliver?" />
        {state.fieldErrors?.description && <p className="form-error-summary">{state.fieldErrors.description}</p>}
      </div>
      {state.status === "duplicate" && <p className="form-error-summary workspace-form-message" role="alert">{state.fieldErrors?.name ?? "A product with this name already exists in your company."}</p>}

      <div className="workspace-form-actions">
        <button className="button button-primary button-large" type="submit" disabled={pending}>
          {pending ? "Creating product…" : "Create product"}<span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
