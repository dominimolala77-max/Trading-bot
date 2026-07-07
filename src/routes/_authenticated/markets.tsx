import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getQuotes, getTimeSeries } from "@/lib/quotes.functions";
import { getWatchlist, addToWatchlist, removeFromWatchlist } from "@/lib/watchlist.functions";
import { ASSET_CATALOG } from "@/lib/assets";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, TrendingUp, TrendingDown } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, YAxis, Tooltip } from "recharts";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/markets")({
  head: () => ({ meta: [{ title: "Markets — TradePulse Bot" }] }),
  component: MarketsPage,
});

function MarketsPage() {
  const qc = useQueryClient();
  const fetchWatchlist = useServerFn(getWatchlist);
  const fetchQuotes = useServerFn(getQuotes);
  const addFn = useServerFn(addToWatchlist);
  const removeFn = useServerFn(removeFromWatchlist);

  const wl = useQuery({ queryKey: ["watchlist"], queryFn: () => fetchWatchlist() });
  const symbols = useMemo(() => wl.data?.items.map((i) => i.symbol) ?? [], [wl.data]);

  const quotes = useQuery({
    queryKey: ["quotes", symbols],
    queryFn: () => fetchQuotes({ data: { symbols } }),
    enabled: symbols.length > 0,
    refetchInterval: 15000,
  });

  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (!selected && symbols.length) setSelected(symbols[0]);
  }, [symbols, selected]);

  const filtered = ASSET_CATALOG.filter((a) =>
    (a.display + a.symbol).toLowerCase().includes(search.toLowerCase()) &&
    !symbols.includes(a.symbol)
  ).slice(0, 8);

  async function handleAdd(symbol: string) {
    try {
      await addFn({ data: { symbol } });
      setSearch("");
      await qc.invalidateQueries({ queryKey: ["watchlist"] });
      toast.success(`Added ${symbol}`);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Add failed"); }
  }
  async function handleRemove(id: string) {
    await removeFn({ data: { id } });
    await qc.invalidateQueries({ queryKey: ["watchlist"] });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Markets</h1>
        <p className="text-sm text-muted-foreground">Live bid/ask · sparklines · full chart</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add asset</CardTitle>
          <CardDescription>Search XM forex, gold, oil, indices, crypto CFDs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Input placeholder="Type a symbol… e.g. EUR/USD, XAU, OIL, BTC" value={search} onChange={(e) => setSearch(e.target.value)} />
            {search && filtered.length > 0 && (
              <div className="absolute z-10 mt-1 w-full rounded-md border border-border bg-popover shadow-lg">
                {filtered.map((a) => (
                  <button key={a.symbol} onClick={() => handleAdd(a.symbol)} className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-accent">
                    <span>{a.display}</span>
                    <span className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px]">{a.category}</Badge>
                      <Plus className="h-3 w-3" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_2fr]">
        <Card>
          <CardHeader><CardTitle>Watchlist</CardTitle></CardHeader>
          <CardContent className="p-0">
            {wl.isLoading && <div className="p-6 text-sm text-muted-foreground">Loading…</div>}
            <div className="divide-y divide-border">
              {wl.data?.items.map((it) => {
                const q = quotes.data?.quotes.find((qq) => qq.symbol === it.symbol);
                const positive = (q?.percent_change ?? 0) >= 0;
                return (
                  <button
                    key={it.id}
                    onClick={() => setSelected(it.symbol)}
                    className={`flex w-full items-center justify-between px-4 py-3 text-left hover:bg-accent ${selected === it.symbol ? "bg-accent" : ""}`}
                  >
                    <div>
                      <div className="font-medium">{it.display_name}</div>
                      <div className="text-xs text-muted-foreground">
                        {q?.bid && q?.ask ? `${q.bid} / ${q.ask}` : "…"}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`text-sm font-mono ${positive ? "text-gain" : "text-loss"}`}>
                        {q?.percent_change != null ? `${positive ? "+" : ""}${q.percent_change.toFixed(2)}%` : "—"}
                      </div>
                      <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleRemove(it.id); }}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{selected ?? "Select an asset"}</CardTitle>
            <CardDescription>15-minute candles · last 80 bars (Twelve Data)</CardDescription>
          </CardHeader>
          <CardContent>
            {selected && <AssetChart symbol={selected} />}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AssetChart({ symbol }: { symbol: string }) {
  const fetchSeries = useServerFn(getTimeSeries);
  const q = useQuery({
    queryKey: ["series", symbol],
    queryFn: () => fetchSeries({ data: { symbol, interval: "15min", outputsize: 80 } }),
    refetchInterval: 60000,
  });
  const data = q.data?.series ?? [];
  const first = data[0]?.v;
  const last = data[data.length - 1]?.v;
  const pct = first && last ? ((last - first) / first) * 100 : 0;

  return (
    <div>
      <div className="mb-4 flex items-baseline gap-3">
        <div className="font-display text-3xl font-bold">{last ? last.toFixed(5) : "—"}</div>
        <div className={`inline-flex items-center gap-1 text-sm font-mono ${pct >= 0 ? "text-gain" : "text-loss"}`}>
          {pct >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
          {pct >= 0 ? "+" : ""}{pct.toFixed(2)}%
        </div>
      </div>
      <div className="h-72">
        <ResponsiveContainer>
          <LineChart data={data}>
            <YAxis domain={["auto","auto"]} width={60} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }} labelFormatter={(l) => `Time: ${l}`} />
            <Line type="monotone" dataKey="v" stroke="var(--color-primary)" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      {q.data?.error && <div className="mt-2 text-xs text-loss">Data error: {q.data.error}</div>}
    </div>
  );
}