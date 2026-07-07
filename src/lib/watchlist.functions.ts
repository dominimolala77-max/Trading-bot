import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { ASSET_CATALOG, DEFAULT_WATCHLIST } from "./assets";

export const getWatchlist = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase.from("watchlist").select("*").eq("user_id", userId).order("created_at");
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) {
      const seeds = DEFAULT_WATCHLIST
        .map((sym) => ASSET_CATALOG.find((a) => a.symbol === sym))
        .filter((a): a is NonNullable<typeof a> => !!a)
        .map((a) => ({ user_id: userId, symbol: a.symbol, display_name: a.display, category: a.category }));
      const { data: inserted } = await supabase.from("watchlist").insert(seeds).select();
      return { items: inserted ?? [] };
    }
    return { items: data };
  });

const AddInput = z.object({ symbol: z.string().min(1).max(20) });
export const addToWatchlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => AddInput.parse(d))
  .handler(async ({ data, context }) => {
    const asset = ASSET_CATALOG.find((a) => a.symbol === data.symbol);
    if (!asset) throw new Error("Unknown symbol");
    const { error } = await context.supabase.from("watchlist").insert({
      user_id: context.userId, symbol: asset.symbol, display_name: asset.display, category: asset.category,
    });
    if (error && !error.message.includes("duplicate")) throw new Error(error.message);
    return { ok: true };
  });

const RemoveInput = z.object({ id: z.string().uuid() });
export const removeFromWatchlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => RemoveInput.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("watchlist").delete().eq("id", data.id).eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });