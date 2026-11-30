import { fileTypeFromBuffer } from "file-type";

export const maxImageBytes = 4 * 1024 * 1024;

const imageExtensions = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

type SupportedImageMime = keyof typeof imageExtensions;
type SupportedImageExtension = typeof imageExtensions[SupportedImageMime];

type ImageValidation =
  | { valid: true; bytes: Uint8Array; mime: SupportedImageMime; extension: SupportedImageExtension }
  | { valid: false; status: 400 | 413 | 415; message: string };

export async function validateImageUpload(image: File): Promise<ImageValidation> {
  if (image.size === 0) {
    return { valid: false, status: 400, message: "Choose an image file to upload." };
  }
  if (image.size > maxImageBytes) {
    return { valid: false, status: 413, message: "Images must be 4 MB or smaller." };
  }
  if (
    image.type !== "image/jpeg" &&
    image.type !== "image/png" &&
    image.type !== "image/webp"
  ) {
    return {
      valid: false,
      status: 415,
      message: "Use a JPEG, PNG, or WebP image. SVG files are not allowed.",
    };
  }

  const bytes = new Uint8Array(await image.arrayBuffer());
  const detectedType = await fileTypeFromBuffer(bytes);
  if (!detectedType || detectedType.mime !== image.type) {
    return {
      valid: false,
      status: 415,
      message: "The file contents do not match a supported image format.",
    };
  }

  return {
    valid: true,
    bytes,
    mime: image.type,
    extension: imageExtensions[image.type],
  };
}
