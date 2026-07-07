import { createFileRoute } from "@tanstack/react-router";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Bot, Construction } from "lucide-react";

export const Route = createFileRoute("/_authenticated/bot")({
  head: () => ({ meta: [{ title: "Bot Control — TradePulse Bot" }] }),
  component: BotPage,
});

function BotPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Bot Control</h1>
        <p className="text-sm text-muted-foreground">Start / stop the automated trading engine</p>
      </div>
      <Alert>
        <Construction className="h-4 w-4" />
        <AlertTitle>Coming in Phase 2</AlertTitle>
        <AlertDescription>
          The bot control loop (scheduled tick + confirmation modals for live trades + manual one-click orders)
          lands in the next update. Configure your strategy and broker settings now to be ready.
        </AlertDescription>
      </Alert>
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Bot className="h-5 w-5"/> What's next turn</CardTitle></CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <div>• Start / Stop bot buttons wired to a scheduled tick (pg_cron)</div>
          <div>• Strategy evaluator: MA crossover, RSI, ATR-based SL/TP</div>
          <div>• Confirmation modal for every live trade on real accounts</div>
          <div>• Manual one-click buy / sell with position sizing helper</div>
          <div>• Daily loss limit enforcement + auto-stop</div>
        </CardContent>
      </Card>
    </div>
  );
}