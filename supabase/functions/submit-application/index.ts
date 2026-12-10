import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};
import { z } from "https://esm.sh/zod@3.23.8";

const interests = [
  "Catwalk & Presence Training",
  "Creative Direction",
  "Fashion Styling",
  "Pageant Production",
  "General",
] as const;

const BodySchema = z.object({
  first_name: z.string().trim().min(1).max(100),
  last_name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(5).max(40),
  interest: z.enum(interests),
  message: z.string().trim().max(1000).optional().nullable(),
});

const TEMPLATE_BY_INTEREST: Record<string, string> = {
  "Catwalk & Presence Training": "catalog-catwalk",
  "Creative Direction": "catalog-creative-direction",
  "Fashion Styling": "catalog-styling",
  "Pageant Production": "catalog-pageant",
  "General": "catalog-general",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const json = await req.json();
    const parsed = BodySchema.safeParse(json);
    if (!parsed.success) {
      return new Response(
        JSON.stringify({ error: parsed.error.flatten().fieldErrors }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    const data = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const id = crypto.randomUUID();
    const { error: insertErr } = await supabase.from("applications").insert({
      id,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      phone: data.phone,
      interest: data.interest,
      message: data.message ?? null,
    });
    if (insertErr) throw insertErr;

    // Branded Resend booking emails (two messages + admin copy, optional PDF).
    try {
      await supabase.functions.invoke("send-booking-emails", {
        body: {
          first_name: data.first_name,
          last_name: data.last_name,
          email: data.email,
          phone: data.phone,
          interest: data.interest,
          message: data.message ?? null,
        },
      });
    } catch (e) {
      console.log("booking emails skipped:", (e as Error).message);
    }

    // Try to send emails — will no-op gracefully if email infra is not yet provisioned.
    try {
      const { data: settings } = await supabase
        .from("app_settings")
        .select("notification_emails,site_name")
        .eq("id", 1)
        .maybeSingle();

      const adminEmails: string[] = settings?.notification_emails ?? [];
      const templateName = TEMPLATE_BY_INTEREST[data.interest] ?? "catalog-general";

      // Applicant catalog email
      await supabase.functions.invoke("send-transactional-email", {
        body: {
          templateName,
          recipientEmail: data.email,
          idempotencyKey: `${templateName}-${id}`,
          templateData: { name: data.first_name, interest: data.interest },
        },
      }).catch((e) => console.log("applicant email skipped:", e?.message));

      // Internal admin notifications
      for (const adminEmail of adminEmails) {
        await supabase.functions.invoke("send-transactional-email", {
          body: {
            templateName: "application-received-internal",
            recipientEmail: adminEmail,
            idempotencyKey: `internal-${id}-${adminEmail}`,
            templateData: {
              firstName: data.first_name,
              lastName: data.last_name,
              email: data.email,
              phone: data.phone,
              interest: data.interest,
              message: data.message ?? "",
            },
          },
        }).catch((e) => console.log("admin email skipped:", e?.message));
      }
    } catch (e) {
      console.log("email layer unavailable:", (e as Error).message);
    }

    return new Response(JSON.stringify({ success: true, id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("submit-application error:", err);
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
