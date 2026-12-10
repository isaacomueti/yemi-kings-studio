import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2 } from "lucide-react";

type Booking = {
  id: string;
  service: string;
  full_name: string;
  email: string;
  phone: string | null;
  preferred_date: string | null;
  preferred_time: string | null;
  location: string | null;
  notes: string | null;
  pricing_preference: string | null;
  pricing_note: string | null;
  status: string;
  created_at: string;
};

const STATUSES = ["new", "contacted", "confirmed", "done", "cancelled"] as const;

const PRICING_LABEL: Record<string, string> = {
  per_session: "Per session",
  per_photo: "Per photo",
  either: "Flexible",
};

const STATUS_STYLES: Record<string, string> = {
  new: "bg-blue-500/15 text-blue-300 border-blue-400/30",
  contacted: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  confirmed: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  done: "bg-zinc-500/15 text-zinc-300 border-zinc-400/30",
  cancelled: "bg-red-500/15 text-red-300 border-red-400/30",
};

export default function AdminBookings() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("booking_requests")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setRows((data ?? []) as Booking[]);
    }
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("booking_requests").update({ status }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this booking request?")) return;
    const { error } = await supabase.from("booking_requests").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Session Bookings</h1>
        <p className="text-muted-foreground text-sm mt-1">Requests submitted from the public booking page.</p>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</div>
      ) : rows.length === 0 ? (
        <div className="bg-card border border-border rounded-md p-12 text-center text-muted-foreground">
          No booking requests yet.
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="bg-card border border-border rounded-md p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-medium text-foreground">{r.full_name}</h3>
                    <span className={`text-[10px] uppercase tracking-wider border rounded px-2 py-0.5 ${STATUS_STYLES[r.status] ?? STATUS_STYLES.new}`}>
                      {r.status}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">{r.service}</div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={r.status}
                    onChange={(e) => updateStatus(r.id, e.target.value)}
                    className="bg-background border border-border rounded px-2 py-1 text-sm text-foreground"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <Button size="icon" variant="ghost" onClick={() => remove(r.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-muted-foreground text-xs uppercase tracking-wider mb-0.5">Contact</div>
                  <div className="text-foreground">
                    <a href={`mailto:${r.email}`} className="underline">{r.email}</a>
                    {r.phone ? <> · <a href={`tel:${r.phone}`} className="underline">{r.phone}</a></> : null}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground text-xs uppercase tracking-wider mb-0.5">Preferred</div>
                  <div className="text-foreground">
                    {r.preferred_date ?? "Any date"} {r.preferred_time ? `· ${r.preferred_time}` : ""}
                  </div>
                </div>
                {r.location && (
                  <div>
                    <div className="text-muted-foreground text-xs uppercase tracking-wider mb-0.5">Location</div>
                    <div className="text-foreground">{r.location}</div>
                  </div>
                )}
                <div>
                  <div className="text-muted-foreground text-xs uppercase tracking-wider mb-0.5">Received</div>
                  <div className="text-foreground">{new Date(r.created_at).toLocaleString()}</div>
                </div>
                {r.pricing_preference && (
                  <div>
                    <div className="text-muted-foreground text-xs uppercase tracking-wider mb-0.5">Billing preference</div>
                    <div className="text-foreground">
                      {PRICING_LABEL[r.pricing_preference] ?? r.pricing_preference}
                      {r.pricing_note ? <span className="text-muted-foreground"> · {r.pricing_note}</span> : null}
                    </div>
                  </div>
                )}
              </div>

              {r.notes && (
                <div className="mt-3 pt-3 border-t border-border text-sm">
                  <div className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Notes</div>
                  <div className="text-foreground whitespace-pre-wrap">{r.notes}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}