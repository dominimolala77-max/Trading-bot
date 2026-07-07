import { createFileRoute } from "@tanstack/react-router";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/strategy")({
  head: () => ({ meta: [{ title: "Strategy — TradePulse Bot" }] }),
  component: StrategyPage,
});

function StrategyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Strategy</h1>
        <p className="text-sm text-muted-foreground">Define rules or let AI suggest them</p>
      </div>
      <Alert>
        <Sparkles className="h-4 w-4" />
        <AlertTitle>Coming in Phase 2</AlertTitle>
        <AlertDescription>The AI-assisted strategy builder (MA/RSI rules, ATR-based SL/TP, risk limits) drops next.</AlertDescription>
      </Alert>
    </div>
  );
}