import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function hashPassword(pw: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(`${salt}:${pw}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

async function sign(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { slug, password } = await req.json();
    if (!slug || !password) {
      return new Response(JSON.stringify({ error: "Missing slug or password" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: gallery, error } = await supabase
      .from("private_galleries")
      .select("id, slug, password_hash, expires_at, title")
      .eq("slug", slug)
      .maybeSingle();
    if (error || !gallery) {
      return new Response(JSON.stringify({ error: "Gallery not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (gallery.expires_at && new Date(gallery.expires_at) < new Date()) {
      return new Response(JSON.stringify({ error: "This gallery has expired" }), { status: 410, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const candidate = await hashPassword(password, gallery.id);
    if (candidate !== gallery.password_hash) {
      return new Response(JSON.stringify({ error: "Incorrect password" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const secret = Deno.env.get("GALLERY_TOKEN_SECRET")!;
    const expires = Date.now() + 24 * 60 * 60 * 1000;
    const body = btoa(JSON.stringify({ gid: gallery.id, exp: expires }))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const sig = await sign(body, secret);
    const token = `${body}.${sig}`;
    return new Response(JSON.stringify({ token, title: gallery.title }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});