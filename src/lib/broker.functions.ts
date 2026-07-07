import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const SaveInput = z.object({
  platform: z.enum(["MT4","MT5"]),
  server: z.string().min(2).max(60),
  account_number: z.string().min(3).max(30),
  password: z.string().min(3).max(200),
  mode: z.enum(["demo","real"]),
});

/** Encrypts broker password via pgcrypto before storing. */
export const saveBrokerSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => SaveInput.parse(d))
  .handler(async ({ data, context }) => {
    const key = process.env.BROKER_ENC_KEY;
    if (!key) throw new Error("BROKER_ENC_KEY not configured");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Encrypt server-side via a small SQL RPC (service-role only).
    const admin = supabaseAdmin as unknown as {
      rpc: (name: string, params: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
    };
    const { data: enc, error: encErr } = await admin.rpc("encrypt_broker_password", {
      plaintext: data.password, key,
    });
    if (encErr) throw new Error(`encrypt failed: ${encErr.message}`);

    const { error } = await supabaseAdmin.from("broker_settings").upsert({
      user_id: context.userId,
      broker: "XM",
      platform: data.platform,
      server: data.server,
      account_number: data.account_number,
      password_encrypted: enc as unknown as string,
      mode: data.mode,
    });
    if (error) throw new Error(error.message);

    await supabaseAdmin.from("activity_log").insert({
      user_id: context.userId,
      event: "broker_settings_saved",
      meta: { mode: data.mode, platform: data.platform, server: data.server },
    });
    return { ok: true };
  });

const TestInput = z.object({
  platform: z.enum(["MT4","MT5"]),
  server: z.string().min(2),
  account_number: z.string().min(3),
  password: z.string().min(3),
});

/** Safe format-only validation. Does NOT place any orders. */
export const testBrokerConnection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => TestInput.parse(d))
  .handler(async ({ data, context }) => {
    const validServer = /^[A-Za-z0-9._\- ]+$/.test(data.server) && data.server.length >= 3;
    const validAcct = /^\d{3,15}$/.test(data.account_number);
    const validPw = data.password.length >= 6;
    const ok = validServer && validAcct && validPw;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("broker_settings").update({
      last_test_at: new Date().toISOString(),
      last_test_status: ok ? "credentials_ok" : "invalid_format",
    }).eq("user_id", context.userId);

    await supabaseAdmin.from("activity_log").insert({
      user_id: context.userId,
      event: "broker_test_connection",
      meta: { ok, checks: { server: validServer, account: validAcct, password: validPw } },
    });

    return {
      ok,
      message: ok
        ? "Credentials look valid. Live MT4/MT5 handshake activates once the broker bridge is connected in Phase 2."
        : "One or more fields look malformed. Server must be alphanumeric, account number all digits, password ≥ 6 chars.",
    };
  });

export const getBrokerSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("broker_settings")
      .select("broker, platform, server, account_number, mode, last_test_at, last_test_status")
      .eq("user_id", context.userId).maybeSingle();
    return { settings: data ?? null };
  });