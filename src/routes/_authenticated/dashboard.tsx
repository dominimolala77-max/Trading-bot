import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, TrendingUp, TrendingDown, Bot } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — TradePulse Bot" }] }),
  component: Dashboard,
});

type Trade = { id: string; symbol: string; side: string; volume: number; entry_price: number; exit_price: number | null; status: string; pnl: number | null; opened_at: string; source: string };

function Dashboard() {
  const [openTrades, setOpenTrades] = useState<Trade[]>([]);
  const [closedTrades, setClosedTrades] = useState<Trade[]>([]);
  const [botRunning, setBotRunning] = useState(false);
  const [mode, setMode] = useState<string>("demo");

  useEffect(() => {
    (async () => {
      const [{ data: open }, { data: closed }, { data: bot }, { data: broker }] = await Promise.all([
        supabase.from("trades").select("*").eq("status", "open").order("opened_at", { ascending: false }),
        supabase.from("trades").select("*").eq("status", "closed").order("closed_at", { ascending: false }).limit(20),
        supabase.from("bot_state").select("is_running").maybeSingle(),
        supabase.from("broker_settings").select("mode").maybeSingle(),
      ]);
      setOpenTrades((open ?? []) as Trade[]);
      setClosedTrades((closed ?? []) as Trade[]);
      setBotRunning(!!bot?.is_running);
      if (broker?.mode) setMode(broker.mode);
    })();
    const ch = supabase.channel("dash-trades")
      .on("postgres_changes", { event: "*", schema: "public", table: "trades" }, () => {
        supabase.from("trades").select("*").eq("status", "open").then(({ data }) => setOpenTrades((data ?? []) as Trade[]));
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const totalOpenPnl = openTrades.reduce((sum, t) => sum + (t.pnl ?? 0), 0);
  const totalRealizedPnl = closedTrades.reduce((sum, t) => sum + (t.pnl ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Portfolio overview & bot activity</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={mode === "real" ? "destructive" : "outline"}>{mode.toUpperCase()} ACCOUNT</Badge>
          <Badge variant={botRunning ? "default" : "outline"} className="gap-1">
            <Bot className="h-3 w-3" /> Bot {botRunning ? "running" : "idle"}
          </Badge>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open P&L" value={totalOpenPnl} icon={Activity} />
        <StatCard label="Realized P&L (recent)" value={totalRealizedPnl} icon={TrendingUp} />
        <StatCard label="Open positions" value={openTrades.length} icon={Bot} isCount />
        <StatCard label="Closed trades" value={closedTrades.length} icon={TrendingDown} isCount />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Open positions</CardTitle>
          <CardDescription>Live from your account</CardDescription>
        </CardHeader>
        <CardContent>
          {openTrades.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">No open positions</div>
          ) : (
            <div className="divide-y divide-border">
              {openTrades.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-medium">{t.symbol} <Badge variant="outline" className="ml-2">{t.side}</Badge></div>
                    <div className="text-xs text-muted-foreground">{t.source} · vol {t.volume} · entry {t.entry_price}</div>
                  </div>
                  <div className={`font-mono ${((t.pnl ?? 0) >= 0) ? "text-gain" : "text-loss"}`}>
                    {(t.pnl ?? 0).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, isCount }: { label: string; value: number; icon: React.ComponentType<{ className?: string }>; isCount?: boolean }) {
  const isNegative = !isCount && value < 0;
  const isPositive = !isCount && value > 0;
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className={`mt-2 font-display text-2xl font-bold ${isNegative ? "text-loss" : isPositive ? "text-gain" : ""}`}>
          {isCount ? value : `${value >= 0 ? "+" : ""}${value.toFixed(2)}`}
        </div>
      </CardContent>
    </Card>
  );
}