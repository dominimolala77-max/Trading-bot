import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const QuoteInput = z.object({ symbols: z.array(z.string()).min(1).max(20) });

export type Quote = {
  symbol: string;
  price: number | null;
  change: number | null;
  percent_change: number | null;
  bid?: number | null;
  ask?: number | null;
  error?: string;
};

/** Fetch quotes from Twelve Data. Free tier: 8 req/min. */
export const getQuotes = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => QuoteInput.parse(d))
  .handler(async ({ data }): Promise<{ quotes: Quote[] }> => {
    const apiKey = process.env.TWELVE_DATA_API_KEY;
    if (!apiKey) throw new Error("TWELVE_DATA_API_KEY not configured");

    const url = new URL("https://api.twelvedata.com/quote");
    url.searchParams.set("symbol", data.symbols.join(","));
    url.searchParams.set("apikey", apiKey);

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`Twelve Data error ${res.status}`);
    const json = (await res.json()) as unknown;

    const quotes: Quote[] = data.symbols.map((sym) => {
      const raw = data.symbols.length === 1 ? json : (json as Record<string, unknown>)[sym];
      if (!raw || typeof raw !== "object") return { symbol: sym, price: null, change: null, percent_change: null, error: "no data" };
      const r = raw as Record<string, string>;
      if (r.status === "error") return { symbol: sym, price: null, change: null, percent_change: null, error: r.message ?? "error" };
      const price = parseFloat(r.close ?? r.price ?? "");
      const change = parseFloat(r.change ?? "");
      const pct = parseFloat(r.percent_change ?? "");
      const spread = price * 0.00008;
      return {
        symbol: sym,
        price: Number.isFinite(price) ? price : null,
        change: Number.isFinite(change) ? change : null,
        percent_change: Number.isFinite(pct) ? pct : null,
        bid: Number.isFinite(price) ? +(price - spread).toFixed(5) : null,
        ask: Number.isFinite(price) ? +(price + spread).toFixed(5) : null,
      };
    });
    return { quotes };
  });

const SeriesInput = z.object({
  symbol: z.string(),
  interval: z.enum(["1min","5min","15min","1h","1day"]).default("15min"),
  outputsize: z.number().min(10).max(200).default(80),
});

export const getTimeSeries = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => SeriesInput.parse(d))
  .handler(async ({ data }) => {
    const apiKey = process.env.TWELVE_DATA_API_KEY;
    if (!apiKey) throw new Error("TWELVE_DATA_API_KEY not configured");
    const url = new URL("https://api.twelvedata.com/time_series");
    url.searchParams.set("symbol", data.symbol);
    url.searchParams.set("interval", data.interval);
    url.searchParams.set("outputsize", String(data.outputsize));
    url.searchParams.set("apikey", apiKey);
    const res = await fetch(url.toString());
    const json = (await res.json()) as { values?: Array<{ datetime: string; close: string }>; status?: string; message?: string };
    if (json.status === "error") return { series: [] as Array<{ t: string; v: number }>, error: json.message };
    const series = (json.values ?? []).reverse().map((v) => ({ t: v.datetime, v: parseFloat(v.close) })).filter((p) => Number.isFinite(p.v));
    return { series };
  });