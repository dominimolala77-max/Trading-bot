import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getBrokerSettings, saveBrokerSettings, testBrokerConnection } from "@/lib/broker.functions";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ShieldCheck, AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — TradePulse Bot" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const load = useServerFn(getBrokerSettings);
  const save = useServerFn(saveBrokerSettings);
  const test = useServerFn(testBrokerConnection);

  const [platform, setPlatform] = useState<"MT4" | "MT5">("MT5");
  const [server, setServer] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [password, setPassword] = useState("");
  const [isReal, setIsReal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState<{ mode: string; server: string; account_number: string } | null>(null);

  useEffect(() => {
    load().then((r) => {
      if (r.settings) {
        setPlatform((r.settings.platform as "MT4" | "MT5") ?? "MT5");
        setServer(r.settings.server ?? "");
        setAccountNumber(r.settings.account_number ?? "");
        setIsReal(r.settings.mode === "real");
        setSaved({ mode: r.settings.mode, server: r.settings.server, account_number: r.settings.account_number });
      }
    }).catch(() => {});
  }, [load]);

  async function handleSave() {
    if (!password) return toast.error(saved ? "Re-enter password to update settings" : "Enter your broker password");
    setLoading(true);
    try {
      await save({ data: { platform, server, account_number: accountNumber, password, mode: isReal ? "real" : "demo" } });
      toast.success("Broker settings saved (password encrypted)");
      setPassword("");
      setSaved({ mode: isReal ? "real" : "demo", server, account_number: accountNumber });
    } catch (e) { toast.error(e instanceof Error ? e.message : "Save failed"); }
    finally { setLoading(false); }
  }

  async function handleTest() {
    if (!password) return toast.error("Enter password to test");
    setLoading(true);
    try {
      const r = await test({ data: { platform, server, account_number: accountNumber, password } });
      if (r.ok) toast.success(r.message); else toast.error(r.message);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Test failed"); }
    finally { setLoading(false); }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Broker settings</h1>
        <p className="text-sm text-muted-foreground">Connect your XM MT4/MT5 account. Credentials are encrypted at rest.</p>
      </div>

      {isReal && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Real account mode</AlertTitle>
          <AlertDescription>
            The bot will execute live trades on funds. Every trade requires explicit confirmation. Use with strict risk limits.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>XM connection</CardTitle>
          <CardDescription>Test only performs credential validation — no orders are placed.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 px-4 py-3">
            <div>
              <div className="font-medium">Account mode</div>
              <div className="text-xs text-muted-foreground">{isReal ? "Live money — trades affect your XM balance" : "Demo — safe practice environment"}</div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-sm ${!isReal ? "text-gain" : "text-muted-foreground"}`}>Demo</span>
              <Switch checked={isReal} onCheckedChange={setIsReal} />
              <span className={`text-sm ${isReal ? "text-loss" : "text-muted-foreground"}`}>Real</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Platform</Label>
              <Select value={platform} onValueChange={(v) => setPlatform(v as "MT4" | "MT5")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="MT5">MetaTrader 5</SelectItem>
                  <SelectItem value="MT4">MetaTrader 4</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Server</Label>
              <Input placeholder="e.g. XMGlobal-MT5 6" value={server} onChange={(e) => setServer(e.target.value)} />
            </div>
            <div>
              <Label>Account number</Label>
              <Input inputMode="numeric" pattern="[0-9]*" placeholder="e.g. 12345678" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
            </div>
            <div>
              <Label>Password</Label>
              <Input type="password" placeholder={saved ? "•••••• (re-enter to change)" : "Broker password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button onClick={handleTest} variant="outline" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
              Test connection
            </Button>
            <Button onClick={handleSave} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save settings
            </Button>
          </div>
        </CardContent>
      </Card>

      <Alert>
        <ShieldCheck className="h-4 w-4" />
        <AlertTitle>How your credentials are stored</AlertTitle>
        <AlertDescription>
          Passwords are encrypted with pgcrypto server-side before hitting the database and never exposed to the browser. Access is scoped to your account by row-level security.
        </AlertDescription>
      </Alert>
    </div>
  );
}