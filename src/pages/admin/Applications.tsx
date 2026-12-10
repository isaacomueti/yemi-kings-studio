import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Download, FileText } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface App {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  interest: string;
  message: string | null;
  status: string;
  internal_notes: string | null;
  created_at: string;
}

const interests = [
  "Catwalk & Presence Training",
  "Creative Direction",
  "Fashion Styling",
  "Pageant Production",
  "General",
];
const statuses = ["new", "contacted", "archived"];

export default function Applications() {
  const [apps, setApps] = useState<App[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [interestFilter, setInterestFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<App | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("applications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000);
    if (error) toast({ title: "Error loading", description: error.message, variant: "destructive" });
    setApps(data ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return apps.filter((a) => {
      if (interestFilter !== "all" && a.interest !== interestFilter) return false;
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.first_name.toLowerCase().includes(q) ||
        a.last_name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.phone.toLowerCase().includes(q)
      );
    });
  }, [apps, search, interestFilter, statusFilter]);

  const exportCSV = () => {
    const header = ["First name", "Last name", "Email", "Phone", "Interest", "Status", "Submitted", "Message"];
    const rows = filtered.map((a) => [
      a.first_name, a.last_name, a.email, a.phone, a.interest, a.status,
      new Date(a.created_at).toISOString(), (a.message ?? "").replace(/\n/g, " "),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `applications-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFontSize(14);
    doc.text("Yemi Kings · Applications", 14, 15);
    autoTable(doc, {
      startY: 22,
      head: [["Name", "Email", "Phone", "Interest", "Status", "Submitted"]],
      body: filtered.map((a) => [
        `${a.first_name} ${a.last_name}`,
        a.email, a.phone, a.interest, a.status,
        new Date(a.created_at).toLocaleString(),
      ]),
      styles: { fontSize: 9 },
    });
    doc.save(`applications-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const updateApp = async (patch: Partial<App>) => {
    if (!selected) return;
    const { error } = await supabase.from("applications").update(patch).eq("id", selected.id);
    if (error) return toast({ title: "Update failed", description: error.message, variant: "destructive" });
    setApps((prev) => prev.map((a) => (a.id === selected.id ? { ...a, ...patch } : a)));
    setSelected({ ...selected, ...patch });
    toast({ title: "Saved" });
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="font-display text-3xl text-foreground">Applications</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCSV}>
            <Download className="h-4 w-4 mr-2" /> CSV
          </Button>
          <Button variant="outline" size="sm" onClick={exportPDF}>
            <FileText className="h-4 w-4 mr-2" /> PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <Input placeholder="Search name, email, phone…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select value={interestFilter} onValueChange={setInterestFilter}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All interests</SelectItem>
            {interests.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr className="text-left">
                <th className="p-3 font-medium">Name</th>
                <th className="p-3 font-medium">Email</th>
                <th className="p-3 font-medium">Interest</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">Loading…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No applications.</td></tr>
              ) : filtered.map((a) => (
                <tr key={a.id} onClick={() => setSelected(a)} className="border-t border-border cursor-pointer hover:bg-muted/30">
                  <td className="p-3">{a.first_name} {a.last_name}</td>
                  <td className="p-3 text-muted-foreground">{a.email}</td>
                  <td className="p-3">{a.interest}</td>
                  <td className="p-3"><Badge variant={a.status === "new" ? "default" : "secondary"}>{a.status}</Badge></td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">{new Date(a.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle>{selected.first_name} {selected.last_name}</SheetTitle>
              </SheetHeader>
              <div className="space-y-4 mt-6">
                <Field label="Email" value={selected.email} />
                <Field label="Phone" value={selected.phone} />
                <Field label="Interest" value={selected.interest} />
                <Field label="Submitted" value={new Date(selected.created_at).toLocaleString()} />
                {selected.message && <Field label="Message" value={selected.message} />}

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Status</label>
                  <Select value={selected.status} onValueChange={(v) => updateApp({ status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Internal notes</label>
                  <Textarea
                    rows={5}
                    defaultValue={selected.internal_notes ?? ""}
                    onBlur={(e) => {
                      const v = e.target.value;
                      if (v !== (selected.internal_notes ?? "")) updateApp({ internal_notes: v });
                    }}
                  />
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm text-foreground whitespace-pre-wrap">{value}</p>
    </div>
  );
}
