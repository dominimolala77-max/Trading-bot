import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Activity, Bot, LineChart, Newspaper, ShieldCheck, Zap } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2 font-display text-lg font-bold">
          <Activity className="h-6 w-6 text-primary" />
          TradePulse Bot
        </div>
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost"><Link to="/auth">Sign in</Link></Button>
          <Button asChild><Link to="/auth">Get started</Link></Button>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 pt-16 pb-20 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-primary" /> Live markets · Automated bot · AI news signals
        </div>
        <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">
          Trade smarter with an automated bot that never sleeps.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
          Connect your XM demo or real account, monitor forex, gold and oil in real time,
          and let TradePulse execute your strategy with strict risk controls and AI-analyzed news.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button asChild size="lg"><Link to="/auth">Create free account</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/auth">Sign in</Link></Button>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { icon: LineChart, title: "Live market dashboard", body: "Forex, gold, oil and CFDs streamed in real time with sparklines and full charts." },
          { icon: Bot, title: "Automated bot control", body: "Start/stop your bot in one click. Every live trade confirmed before it executes." },
          { icon: Newspaper, title: "AI news signals", body: "Financial news scored for sentiment and turned into buy / sell / hold signals." },
          { icon: ShieldCheck, title: "Encrypted broker keys", body: "XM credentials encrypted at rest. Demo/real toggle keeps you in the right mode." },
          { icon: Zap, title: "Smart risk controls", body: "Max risk per trade, daily loss limits, ATR-based stop loss and take profit." },
          { icon: Activity, title: "Full portfolio view", body: "Open P&L, historical performance, and a complete activity audit log." },
        ].map(({ icon: Icon, title, body }) => (
          <div key={title} className="rounded-xl border border-border bg-card p-6">
            <Icon className="mb-3 h-6 w-6 text-primary" />
            <div className="font-display text-lg font-semibold">{title}</div>
            <p className="mt-1 text-sm text-muted-foreground">{body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
