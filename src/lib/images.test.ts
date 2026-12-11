import { describe, expect, it } from "vitest";
import { isOwnImageUrl, sniffImage } from "./images";

const bytes = (...values: (number | string)[]) =>
  new Uint8Array(values.flatMap((v) => (typeof v === "string" ? [...v].map((c) => c.charCodeAt(0)) : [v])));

describe("sniffImage", () => {
  it("recognises real image headers", () => {
    expect(sniffImage(bytes(0xff, 0xd8, 0xff, 0xe0))?.ext).toBe("jpg");
    expect(sniffImage(bytes(0x89, "PNG", 0x0d, 0x0a, 0x1a, 0x0a))?.ext).toBe("png");
    expect(sniffImage(bytes("RIFF", 0, 0, 0, 0, "WEBP"))?.ext).toBe("webp");
    expect(sniffImage(bytes(0, 0, 0, 0x20, "ftypavif"))?.ext).toBe("avif");
  });

  it("rejects scripts and SVG, whatever the file is called", () => {
    expect(sniffImage(bytes("<script>alert(1)</script>"))).toBeNull();
    expect(sniffImage(bytes("<svg onload=alert(1)>"))).toBeNull();
    expect(sniffImage(bytes("GIF89a"))).toBeNull();
    expect(sniffImage(new Uint8Array())).toBeNull();
  });
});

describe("isOwnImageUrl", () => {
  const base = "https://abc.supabase.co";
  const ok = `${base}/storage/v1/object/public/product-images/3f2b8c1e-5d4a-4b6c-9e7f-1a2b3c4d5e6f.webp`;

  it("accepts files in this project's bucket", () => {
    expect(isOwnImageUrl(ok, base)).toBe(true);
    expect(isOwnImageUrl(ok, `${base}/`)).toBe(true);
  });

  it("rejects anything else", () => {
    expect(isOwnImageUrl(ok, undefined)).toBe(false);
    expect(isOwnImageUrl("https://evil.example/x.webp", base)).toBe(false);
    expect(isOwnImageUrl(`${base}/storage/v1/object/public/other-bucket/x.webp`, base)).toBe(false);
    expect(isOwnImageUrl(`${ok}/../../secret`, base)).toBe(false);
    expect(isOwnImageUrl(ok.replace(".webp", ".svg"), base)).toBe(false);
  });

  it("accepts only the bundled sample photos from this site", () => {
    expect(isOwnImageUrl("/samples/sample-07.jpg", undefined)).toBe(true);
    expect(isOwnImageUrl("/samples/sample-7.jpg", undefined)).toBe(false);
    expect(isOwnImageUrl("/samples/../secret.jpg", undefined)).toBe(false);
    expect(isOwnImageUrl("//evil.example/samples/sample-01.jpg", undefined)).toBe(false);
  });
});
