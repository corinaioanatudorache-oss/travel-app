import { describe, expect, it } from "vitest";
import { maxImageBytes, validateImageUpload } from "./image-validation";

function imageFile(bytes: number[], type: string, name = "cover"): File {
  return new File([new Uint8Array(bytes)], name, { type });
}

describe("validateImageUpload", () => {
  it.each([
    {
      type: "image/png",
      extension: "png",
      signature: [
        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
        0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
        0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
        0x08, 0x04, 0x00, 0x00, 0x00, 0xb5, 0x1c, 0x0c,
        0x02, 0x00, 0x00, 0x00, 0x0b, 0x49, 0x44, 0x41,
        0x54, 0x78, 0xda, 0x63, 0xfc, 0xff, 0x1f, 0x00,
        0x03, 0x03, 0x02, 0x00, 0xef, 0xbf, 0x94, 0xed,
        0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44,
        0xae, 0x42, 0x60, 0x82,
      ],
    },
    { type: "image/jpeg", extension: "jpg", signature: [0xff, 0xd8, 0xff, 0xdb] },
    {
      type: "image/webp",
      extension: "webp",
      signature: [
        0x52, 0x49, 0x46, 0x46, 0x22, 0x00, 0x00, 0x00,
        0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x20,
        0x16, 0x00, 0x00, 0x00, 0x30, 0x01, 0x00, 0x9d,
        0x01, 0x2a, 0x01, 0x00, 0x01, 0x00, 0x01, 0x40,
        0x26, 0x25, 0xa4, 0x00, 0x03, 0x70, 0x00, 0xfe,
        0xff, 0x3d, 0x58, 0x00, 0x00, 0x00,
      ],
    },
  ])("accepts a valid $type signature", async ({ type, extension, signature }) => {
    const result = await validateImageUpload(imageFile(signature, type));

    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.mime).toBe(type);
      expect(result.extension).toBe(extension);
      expect([...result.bytes]).toEqual(signature);
    }
  });

  it("rejects empty files, oversized files, unsupported types, and mismatched signatures", async () => {
    const empty = await validateImageUpload(imageFile([], "image/png"));
    const oversized = await validateImageUpload(new File(
      [new Uint8Array(maxImageBytes + 1)],
      "large.png",
      { type: "image/png" },
    ));
    const svg = await validateImageUpload(imageFile([0x3c, 0x73, 0x76, 0x67], "image/svg+xml"));
    const mismatch = await validateImageUpload(imageFile(
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
      "image/jpeg",
    ));

    expect(empty).toMatchObject({ valid: false, status: 400 });
    expect(oversized).toMatchObject({ valid: false, status: 413 });
    expect(svg).toMatchObject({ valid: false, status: 415 });
    expect(mismatch).toMatchObject({ valid: false, status: 415 });
  });

  it("accepts an image at the size limit and rejects an unrecognized signature", async () => {
    const exactLimit = new File([
      new Uint8Array([0xff, 0xd8, 0xff, 0xdb]),
      new Uint8Array(maxImageBytes - 4),
    ], "large.jpg", { type: "image/jpeg" });
    const invalid = await validateImageUpload(imageFile([1, 2, 3, 4], "image/png"));

    expect((await validateImageUpload(exactLimit)).valid).toBe(true);
    expect(invalid).toMatchObject({ valid: false, status: 415 });
  });
});
