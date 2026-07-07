import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";

type Notif = {
  id: string; title: string; body: string | null; kind: string;
  read_at: string | null; created_at: string;
};

export function NotificationBell() {
  const [items, setItems] = useState<Notif[]>([]);
  const unread = items.filter((n) => !n.read_at).length;

  useEffect(() => {
    let mounted = true;
    async function load() {
      const { data } = await supabase
        .from("notifications").select("*")
        .order("created_at", { ascending: false }).limit(15);
      if (mounted && data) setItems(data as Notif[]);
    }
    load();
    const ch = supabase.channel("notif-bell")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications" }, (p) => {
        setItems((cur) => [p.new as Notif, ...cur].slice(0, 15));
      })
      .subscribe();
    return () => { mounted = false; supabase.removeChannel(ch); };
  }, []);

  async function markAllRead() {
    const ids = items.filter((n) => !n.read_at).map((n) => n.id);
    if (!ids.length) return;
    await supabase.from("notifications").update({ read_at: new Date().toISOString() }).in("id", ids);
    setItems((cur) => cur.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
              {unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border p-3">
          <span className="font-medium">Notifications</span>
          <Button variant="ghost" size="sm" onClick={markAllRead}>Mark all read</Button>
        </div>
        <div className="max-h-96 overflow-y-auto">
          {items.length === 0 && <div className="p-6 text-center text-sm text-muted-foreground">No notifications yet</div>}
          {items.map((n) => (
            <div key={n.id} className={`border-b border-border p-3 text-sm ${n.read_at ? "opacity-70" : ""}`}>
              <div className="flex items-center justify-between">
                <span className="font-medium">{n.title}</span>
                <Badge variant="outline" className="text-[10px]">{n.kind}</Badge>
              </div>
              {n.body && <div className="mt-1 text-muted-foreground">{n.body}</div>}
              <div className="mt-1 text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
              </div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}