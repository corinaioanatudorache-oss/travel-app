import type { APIRoute } from "astro";
import { isSameOriginRequest, jsonResponse, requireAdmin } from "../../../lib/admin-api";
import { validateImageUpload } from "../../../lib/image-validation";

export const prerender = false;

export const POST: APIRoute = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return jsonResponse({ error: "Request origin could not be verified." }, 403);
  }

  const access = await requireAdmin(context);
  if (!access.authorized) return access.response;

  let formData: FormData;
  try {
    formData = await context.request.formData();
  } catch {
    return jsonResponse({ error: "Choose an image and try again." }, 400);
  }

  const image = formData.get("image");
  if (!(image instanceof File)) {
    return jsonResponse({ error: "Choose an image file to upload." }, 400);
  }

  const validation = await validateImageUpload(image);
  if (!validation.valid) {
    return jsonResponse({ error: validation.message }, validation.status);
  }

  const path = `${crypto.randomUUID()}.${validation.extension}`;
  const { error } = await access.supabase.storage
    .from("blog-images")
    .upload(path, validation.bytes, {
      contentType: validation.mime,
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) {
    return jsonResponse({ error: "Image upload failed. Please try again." }, 500);
  }

  const { data } = access.supabase.storage.from("blog-images").getPublicUrl(path);
  return jsonResponse({ url: data.publicUrl });
};
