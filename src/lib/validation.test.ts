import { describe, expect, it } from "vitest";
import {
  formToObject,
  loginSchema,
  mfaCodeSchema,
  newPasswordSchema,
  parse,
  productSchema,
  quickUpdateSchema,
} from "./validation";

const ID = "3f2b8c1e-5d4a-4b6c-9e7f-1a2b3c4d5e6f";

const validProduct = {
  name: "  Pearl drop earrings  ",
  category: "Earrings",
  price: "349",
  compare_at_price: "",
  description: "Gold-tone",
  status: "available",
  existingImages: [],
  newImageCount: 1,
};

describe("productSchema", () => {
  it("accepts a valid product and normalises it", () => {
    const r = parse(productSchema, validProduct);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.name).toBe("Pearl drop earrings");
    expect(r.data.price).toBe(349);
    expect(r.data.compare_at_price).toBeNull();
    expect(r.data.featured).toBe(false);
  });

  it("reads the featured checkbox", () => {
    const r = parse(productSchema, { ...validProduct, featured: "on" });
    expect(r.ok && r.data.featured).toBe(true);
  });

  it.each([
    ["missing name", { name: "   " }, "Name is required"],
    ["long name", { name: "x".repeat(121) }, "Name must be 120 characters or fewer"],
    ["decimal price", { price: "12.5" }, "Price must be a whole number of rupees"],
    ["negative price", { price: "-1" }, "Price can't be negative"],
    ["text price", { price: "abc" }, "Price must be a number"],
    ["unknown status", { status: "deleted" }, "Pick an availability"],
    ["too many photos", { newImageCount: 9 }, "Up to 8 photos per product"],
  ])("rejects %s", (_, patch, message) => {
    const r = parse(productSchema, { ...validProduct, ...patch });
    expect(r).toEqual({ ok: false, error: message });
  });

  it("keeps markup as plain text (rendering escapes it) and strips control characters", () => {
    const r = parse(productSchema, { ...validProduct, name: "<script>alert(1)</script>\u0000" });
    expect(r.ok && r.data.name).toBe("<script>alert(1)</script>");
  });

  it("rejects image values that aren't URLs", () => {
    const r = parse(productSchema, { ...validProduct, existingImages: ["javascript:alert(1)"] });
    expect(r.ok).toBe(false);
  });
});

describe("quickUpdateSchema", () => {
  it("requires a UUID id", () => {
    expect(parse(quickUpdateSchema, { id: "1 OR 1=1", price: "10", status: "available" }).ok).toBe(false);
    expect(parse(quickUpdateSchema, { id: ID, price: "10", status: "sold_out" }).ok).toBe(true);
  });
});

describe("auth schemas", () => {
  it("validates login email", () => {
    expect(parse(loginSchema, { email: "not-an-email", password: "x" }).ok).toBe(false);
    expect(parse(loginSchema, { email: "owner@example.com", password: "x" }).ok).toBe(true);
  });

  it("requires a 6-digit code", () => {
    expect(parse(mfaCodeSchema, { factorId: ID, code: "12345" }).ok).toBe(false);
    expect(parse(mfaCodeSchema, { factorId: ID, code: " 123456 " }).ok).toBe(true);
  });

  it("enforces password length and matching", () => {
    expect(parse(newPasswordSchema, { password: "short", confirm: "short" })).toEqual({
      ok: false,
      error: "Use at least 12 characters",
    });
    expect(parse(newPasswordSchema, { password: "long enough pw", confirm: "different pw!!" })).toEqual({
      ok: false,
      error: "Passwords don't match",
    });
  });
});

describe("formToObject", () => {
  it("keeps arrays only for listed keys and skips Next.js internals", () => {
    const form = new FormData();
    form.append("name", "Ring");
    form.append("existingImages", "a");
    form.append("existingImages", "b");
    form.append("$ACTION_ID_123", "");
    expect(formToObject(form, ["existingImages"])).toEqual({ name: "Ring", existingImages: ["a", "b"] });
  });
});
