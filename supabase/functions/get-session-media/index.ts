// Returns signed URLs for a client's session previews (low-res) and, if delivered, finals.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const supaUser = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
    const { data: u } = await supaUser.auth.getUser();
    if (!u?.user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { session_id } = await req.json();
    if (!session_id) return new Response(JSON.stringify({ error: "session_id required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: session } = await admin.from("client_sessions").select("*").eq("id", session_id).maybeSingle();
    if (!session) return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { data: roleRow } = await admin.from("user_roles").select("role").eq("user_id", u.user.id).eq("role", "admin").maybeSingle();
    const isAdmin = !!roleRow;
    if (!isAdmin && session.client_user_id !== u.user.id) {
      return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { data: previews } = await admin.from("session_previews").select("id, original_path, display_order").eq("session_id", session_id).order("display_order");
    const previewsSigned = await Promise.all((previews ?? []).map(async (p) => {
      const { data: signed } = await admin.storage.from("session-media").createSignedUrl(p.original_path, 60 * 60);
      return { id: p.id, url: signed?.signedUrl ?? null };
    }));

    let finalsSigned: { id: string; url: string | null }[] = [];
    if (session.status === "delivered" || isAdmin) {
      const { data: finals } = await admin.from("session_finals").select("id, storage_path, display_order").eq("session_id", session_id).order("display_order");
      finalsSigned = await Promise.all((finals ?? []).map(async (f) => {
        const { data: signed } = f.storage_path
          ? await admin.storage.from("session-media").createSignedUrl(f.storage_path, 60 * 60)
          : { data: null };
        return { id: f.id, url: signed?.signedUrl ?? null };
      }));
    }

    const { data: selections } = await admin.from("session_selections").select("preview_id").eq("session_id", session_id);

    return new Response(JSON.stringify({
      session,
      previews: previewsSigned,
      finals: finalsSigned,
      selected_preview_ids: (selections ?? []).map((s) => s.preview_id),
      viewer_email: u.user.email,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});