export type ProductActionState = {
  status: "idle" | "invalid" | "duplicate";
  fieldErrors?: Record<string, string>;
};

export const INITIAL_PRODUCT_ACTION_STATE: ProductActionState = { status: "idle" };
