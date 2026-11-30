import { defineMiddleware } from "astro:middleware";
import { createRequestSupabaseClient, isSupabaseConfigured } from "./lib/supabase";

export const onRequest = defineMiddleware(async (context, next) => {
  if (import.meta.env.DEV && !isSupabaseConfigured()) return next();
  context.locals.supabase = createRequestSupabaseClient(context);
  return next();
});
