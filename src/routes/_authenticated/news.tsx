import { createFileRoute } from "@tanstack/react-router";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Newspaper } from "lucide-react";

export const Route = createFileRoute("/_authenticated/news")({
  head: () => ({ meta: [{ title: "News & Insights — TradePulse Bot" }] }),
  component: NewsPage,
});

function NewsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">News & Insights</h1>
        <p className="text-sm text-muted-foreground">AI-scored financial news and buy/sell/hold signals</p>
      </div>
      <Alert>
        <Newspaper className="h-4 w-4" />
        <AlertTitle>Coming in Phase 2</AlertTitle>
        <AlertDescription>Wired up in the next update using OpenAI GPT-4o-mini + a live news feed. I'll ask for the OpenAI key when we get there.</AlertDescription>
      </Alert>
    </div>
  );
}