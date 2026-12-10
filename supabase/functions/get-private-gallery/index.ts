import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function verify(token: string, secret: string): Promise<{ gid: string; exp: number } | null> {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const expected = await crypto.subtle.sign("HMAC", key, enc.encode(body));
  const expectedB64 = btoa(String.fromCharCode(...new Uint8Array(expected)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  if (expectedB64 !== sig) return null;
  try {
    const payload = JSON.parse(atob(body.replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch { return null; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { slug, token } = await req.json();
    if (!slug || !token) return new Response(JSON.stringify({ error: "Missing slug or token" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const payload = await verify(token, Deno.env.get("GALLERY_TOKEN_SECRET")!);
    if (!payload) return new Response(JSON.stringify({ error: "Invalid or expired token" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: gallery } = await supabase
      .from("private_galleries")
      .select("id, title, slug, cover_url")
      .eq("slug", slug).eq("id", payload.gid).maybeSingle();
    if (!gallery) return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const { data: items } = await supabase
      .from("private_gallery_items")
      .select("id, image_url, title, display_order")
      .eq("gallery_id", gallery.id).order("display_order");
    return new Response(JSON.stringify({ gallery, items: items ?? [] }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});