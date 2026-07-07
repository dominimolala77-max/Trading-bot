import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/portfolio")({
  head: () => ({ meta: [{ title: "Portfolio — TradePulse Bot" }] }),
  component: Portfolio,
});

type Trade = { id: string; symbol: string; side: string; volume: number; entry_price: number; exit_price: number | null; pnl: number | null; status: string; opened_at: string; closed_at: string | null; source: string; mode: string };
type Activity = { id: string; event: string; meta: Record<string, unknown>; created_at: string };

function Portfolio() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);

  useEffect(() => {
    (async () => {
      const [{ data: t }, { data: a }] = await Promise.all([
        supabase.from("trades").select("*").order("opened_at", { ascending: false }).limit(100),
        supabase.from("activity_log").select("*").order("created_at", { ascending: false }).limit(50),
      ]);
      setTrades((t ?? []) as Trade[]);
      setActivity((a ?? []) as Activity[]);
    })();
  }, []);

  const closed = trades.filter((t) => t.status === "closed");
  const wins = closed.filter((t) => (t.pnl ?? 0) > 0).length;
  const winRate = closed.length ? Math.round((wins / closed.length) * 100) : 0;
  const totalPnl = closed.reduce((s, t) => s + (t.pnl ?? 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Portfolio</h1>
        <p className="text-sm text-muted-foreground">Historical performance & activity log</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="pt-6"><div className="text-xs uppercase text-muted-foreground">Realized P&L</div><div className={`mt-1 font-display text-2xl font-bold ${totalPnl>=0?"text-gain":"text-loss"}`}>{totalPnl>=0?"+":""}{totalPnl.toFixed(2)}</div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-xs uppercase text-muted-foreground">Win rate</div><div className="mt-1 font-display text-2xl font-bold">{winRate}%</div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-xs uppercase text-muted-foreground">Total trades</div><div className="mt-1 font-display text-2xl font-bold">{trades.length}</div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Trade history</CardTitle><CardDescription>Most recent 100</CardDescription></CardHeader>
        <CardContent className="p-0">
          {trades.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">No trades yet</div>
          ) : (
            <div className="divide-y divide-border">
              {trades.map((t) => (
                <div key={t.id} className="flex items-center justify-between px-4 py-3 text-sm">
                  <div>
                    <div className="font-medium">{t.symbol} <Badge variant="outline" className="ml-1">{t.side}</Badge> <Badge variant="outline" className="ml-1 text-[10px]">{t.source}</Badge></div>
                    <div className="text-xs text-muted-foreground">{format(new Date(t.opened_at), "PP p")} · vol {t.volume} · entry {t.entry_price}{t.exit_price ? ` → ${t.exit_price}` : ""}</div>
                  </div>
                  <div className={`font-mono ${(t.pnl ?? 0) >= 0 ? "text-gain" : "text-loss"}`}>
                    {t.status === "open" ? <Badge>OPEN</Badge> : `${(t.pnl ?? 0) >= 0 ? "+" : ""}${(t.pnl ?? 0).toFixed(2)}`}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Activity log</CardTitle></CardHeader>
        <CardContent className="p-0">
          {activity.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">No activity yet</div>
          ) : (
            <div className="divide-y divide-border">
              {activity.map((a) => (
                <div key={a.id} className="px-4 py-3 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">{a.event}</span>
                    <span className="text-xs text-muted-foreground">{format(new Date(a.created_at), "PP p")}</span>
                  </div>
                  {Object.keys(a.meta).length > 0 && (
                    <div className="mt-1 truncate font-mono text-xs text-muted-foreground">{JSON.stringify(a.meta)}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}