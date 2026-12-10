import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { YkHeader } from "@/components/yk/Header";
import { YkFooter } from "@/components/yk/Footer";
import { SEO } from "@/components/seo/SEO";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export default function ClientDashboard() {
  const { user, signOut } = useAuth();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      await supabase.rpc("claim_my_sessions");
      const { data } = await supabase.from("client_sessions").select("*").order("created_at", { ascending: false });
      setSessions(data ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO title="My Sessions" path="/my" />
      <YkHeader />
      <main className="container-yk py-12 min-h-[70vh]">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl">My sessions</h1>
            <p className="text-sm text-muted-foreground">Signed in as {user?.email}</p>
          </div>
          <Button variant="outline" onClick={() => signOut().then(() => location.assign("/"))}>Sign out</Button>
        </div>

        {loading ? <p>Loading…</p> : sessions.length === 0 ? (
          <div className="text-center py-16 border border-border rounded">
            <p className="text-muted-foreground">No sessions yet.</p>
            <p className="text-xs text-muted-foreground mt-2">Once Yemi Kings creates your session it will appear here.</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {sessions.map((s) => (
              <Link key={s.id} to={`/my/sessions/${s.id}`} className="border border-border rounded p-4 bg-card hover:bg-muted/30 transition flex items-center justify-between">
                <div>
                  <p className="font-medium">{s.title}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-[0.2em]">{s.status.replace(/_/g, " ")}</p>
                </div>
                <span className="text-xs text-muted-foreground">View →</span>
              </Link>
            ))}
          </div>
        )}
      </main>
      <YkFooter />
    </div>
  );
}