import { createProductSchema } from "@/modules/products/validation/product.schema";

describe("createProductSchema", () => {
  it("trims names and turns a blank optional description into null", () => {
    expect(createProductSchema.parse({ name: "  BGOF  ", description: "   " })).toEqual({ name: "BGOF", description: null });
  });

  it("requires a nonblank name and limits it to 200 characters", () => {
    expect(createProductSchema.safeParse({ name: "  " }).success).toBe(false);
    expect(createProductSchema.safeParse({ name: "x".repeat(201) }).success).toBe(false);
    expect(createProductSchema.safeParse({ name: "x".repeat(200) }).success).toBe(true);
  });
});
