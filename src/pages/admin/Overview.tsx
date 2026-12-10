import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Inbox, Calendar, Activity, Star } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

interface App { created_at: string; interest: string; status: string }

const COLORS = ["hsl(var(--primary))", "#a78bfa", "#60a5fa", "#34d399", "#f59e0b"];

export default function Overview() {
  const [apps, setApps] = useState<App[]>([]);

  useEffect(() => {
    supabase
      .from("applications")
      .select("created_at,interest,status")
      .order("created_at", { ascending: false })
      .limit(1000)
      .then(({ data }) => setApps(data ?? []));
  }, []);

  const now = Date.now();
  const day = 86400000;
  const last24 = apps.filter((a) => now - new Date(a.created_at).getTime() < day).length;
  const last7 = apps.filter((a) => now - new Date(a.created_at).getTime() < 7 * day).length;

  // Apps per day, last 30 days
  const days: { date: string; count: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now - i * day);
    const key = d.toISOString().slice(5, 10);
    days.push({ date: key, count: 0 });
  }
  apps.forEach((a) => {
    const t = new Date(a.created_at).getTime();
    if (now - t < 30 * day) {
      const key = new Date(a.created_at).toISOString().slice(5, 10);
      const slot = days.find((d) => d.date === key);
      if (slot) slot.count++;
    }
  });

  // Interest breakdown
  const byInterest = Object.entries(
    apps.reduce<Record<string, number>>((acc, a) => {
      acc[a.interest] = (acc[a.interest] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const topInterest = byInterest.sort((a, b) => b.value - a.value)[0]?.name ?? "—";

  const stats = [
    { icon: Inbox, label: "Total applications", value: apps.length },
    { icon: Calendar, label: "Last 7 days", value: last7 },
    { icon: Activity, label: "Last 24 hours", value: last24 },
    { icon: Star, label: "Top interest", value: topInterest },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl text-foreground mb-8">Overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <s.icon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-foreground truncate max-w-[180px]">
                  {s.value}
                </p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-card rounded-lg border border-border p-6 lg:col-span-2">
          <h3 className="font-display text-lg text-foreground mb-4">
            Applications · last 30 days
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={days}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" allowDecimals={false} fontSize={11} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="font-display text-lg text-foreground mb-4">By interest</h3>
          <div className="h-64">
            {byInterest.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={byInterest} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75}>
                    {byInterest.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
