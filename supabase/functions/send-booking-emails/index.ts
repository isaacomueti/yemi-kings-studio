// Branded booking emails via Resend. Sends two messages:
//   1) Personal warm note from Yemi Kings
//   2) Detailed booking info from the studio
// If the booking service/interest mentions "catwalk", attach the admin-managed PDF.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { z } from "https://esm.sh/zod@3.23.8";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const RESEND_URL = "https://api.resend.com/emails";

// Sender domain — falls back to onboarding@resend.dev if yemikings.com is not verified.
const PERSONAL_FROM = "Yemi Kings <hello@example.com>";
const INFO_FROM = "Yemi Kings Studio <hello@example.com>";
const FALLBACK_FROM = "Yemi Kings <onboarding@resend.dev>";

const LOGO_URL = "https://yemikings.com/favicon.png";

const BodySchema = z.object({
  first_name: z.string().trim().min(1).max(100),
  last_name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(3).max(40).optional().nullable(),
  interest: z.string().trim().min(1).max(200),
  message: z.string().trim().max(2000).optional().nullable(),
});

function shell(title: string, inner: string) {
  return `<!doctype html>
<html><body style="margin:0;background:#0b0b0b;color:#f5f5f5;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0b0b0b;padding:32px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#111;border:1px solid #2a2a2a;border-radius:6px;overflow:hidden;">
        <tr><td style="padding:28px 32px 0;text-align:center;">
          <img src="${LOGO_URL}" alt="Yemi Kings" width="56" style="display:inline-block;margin-bottom:18px;" />
          <div style="font-size:11px;letter-spacing:.32em;text-transform:uppercase;color:#bfa46a;">Yemi Kings</div>
          <h1 style="font-size:22px;margin:14px 0 0;color:#fff;font-weight:500;">${title}</h1>
          <div style="width:36px;height:1px;background:#bfa46a;margin:18px auto 0;"></div>
        </td></tr>
        <tr><td style="padding:24px 32px 32px;font-family:Georgia,serif;color:#e8e8e8;font-size:15px;line-height:1.7;">
          ${inner}
        </td></tr>
        <tr><td style="padding:18px 32px 28px;border-top:1px solid #2a2a2a;text-align:center;font-size:11px;color:#777;letter-spacing:.2em;text-transform:uppercase;">
          Yemi Kings &middot; Photography for those who know.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

async function sendEmail(payload: any) {
  if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");
  const res = await fetch(RESEND_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  if (!res.ok) {
    // If domain is not verified, retry once from the fallback sender.
    if (text.includes("domain") || text.includes("verify") || res.status === 403) {
      const retry = await fetch(RESEND_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({ ...payload, from: FALLBACK_FROM }),
      });
      const rt = await retry.text();
      if (!retry.ok) throw new Error(`Resend failed: ${retry.status} ${rt}`);
      return JSON.parse(rt);
    }
    throw new Error(`Resend failed: ${res.status} ${text}`);
  }
  return JSON.parse(text);
}

async function fetchPdfBase64(url: string): Promise<{ filename: string; content: string } | null> {
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    const buf = new Uint8Array(await r.arrayBuffer());
    // base64 encode
    let bin = "";
    for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);
    const b64 = btoa(bin);
    const name = url.split("/").pop()?.split("?")[0] || "catwalk-training.pdf";
    return { filename: name, content: b64 };
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const parsed = BodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: parsed.error.flatten().fieldErrors }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const d = parsed.data;
    const fullName = `${d.first_name} ${d.last_name}`.trim();

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    let pdfAttachment: { filename: string; content: string } | null = null;
    const isCatwalk = /catwalk/i.test(d.interest);
    if (isCatwalk) {
      const { data: settings } = await supabase
        .from("app_settings")
        .select("catwalk_pdf_url")
        .eq("id", 1)
        .maybeSingle();
      const url = (settings as any)?.catwalk_pdf_url;
      if (url) pdfAttachment = await fetchPdfBase64(url);
    }

    // Personal email
    const personalHtml = shell(
      `Welcome, ${d.first_name}.`,
      `<p>Dear ${d.first_name},</p>
       <p>Thank you for reaching out to Yemi Kings. I have personally received your enquiry about <strong>${d.interest}</strong>, and I'm glad you've chosen the studio for this work.</p>
       <p>Every frame we make is intentional — composed, lit, and finished with care. Whether it's a portrait, an editorial, or an event, our session together will be deliberate and elevated.</p>
       <p>A member of the studio will be in touch within 24 hours to confirm your booking and walk through next steps.</p>
       ${isCatwalk ? `<p><em>You'll find our session brief attached to this message.</em></p>` : ""}
       <p style="margin-top:28px;">Warmly,<br/><strong>Yemi Kings</strong><br/><span style="color:#bfa46a;font-size:12px;letter-spacing:.2em;text-transform:uppercase;">Yemi Kings Studio</span></p>`,
    );

    const personalPayload: any = {
      from: PERSONAL_FROM,
      to: [d.email],
      reply_to: "hello@example.com",
      subject: `${d.first_name}, welcome to Yemi Kings`,
      html: personalHtml,
    };
    if (pdfAttachment) personalPayload.attachments = [pdfAttachment];

    // Info email (full booking details, also CC'd to applicant)
    const infoHtml = shell(
      `Booking received`,
      `<p>Hello ${d.first_name},</p>
       <p>This is your booking confirmation from <strong>hello@example.com</strong>. Please keep this for your records.</p>
       <table cellpadding="6" cellspacing="0" style="margin-top:12px;border-collapse:collapse;width:100%;font-size:14px;">
         <tr><td style="color:#888;width:34%;border-bottom:1px solid #2a2a2a;">Full name</td><td style="border-bottom:1px solid #2a2a2a;">${fullName}</td></tr>
         <tr><td style="color:#888;border-bottom:1px solid #2a2a2a;">Email</td><td style="border-bottom:1px solid #2a2a2a;">${d.email}</td></tr>
         ${d.phone ? `<tr><td style="color:#888;border-bottom:1px solid #2a2a2a;">Phone</td><td style="border-bottom:1px solid #2a2a2a;">${d.phone}</td></tr>` : ""}
         <tr><td style="color:#888;border-bottom:1px solid #2a2a2a;">Service</td><td style="border-bottom:1px solid #2a2a2a;">${d.interest}</td></tr>
         ${d.message ? `<tr><td style="color:#888;vertical-align:top;">Message</td><td>${d.message.replace(/</g, "&lt;").replace(/\n/g, "<br/>")}</td></tr>` : ""}
       </table>
       <p style="margin-top:24px;">A member of the house will follow up within 24 hours to confirm scheduling and any preparation details.</p>
       ${isCatwalk ? `<p><em>The session brief is attached to this email.</em></p>` : ""}
       <p style="margin-top:18px;">For anything urgent, reply to this email or write to <a href="mailto:hello@example.com" style="color:#bfa46a;">hello@example.com</a>.</p>`,
    );

    const infoPayload: any = {
      from: INFO_FROM,
      to: [d.email],
      reply_to: "hello@example.com",
      subject: `Your Yemi Kings booking — ${d.interest}`,
      html: infoHtml,
    };
    if (pdfAttachment) infoPayload.attachments = [pdfAttachment];

    // Internal copy to admin notification emails
    const { data: settings2 } = await supabase
      .from("app_settings")
      .select("notification_emails")
      .eq("id", 1)
      .maybeSingle();
    const adminEmails: string[] = (settings2 as any)?.notification_emails ?? [];

    const results: Record<string, any> = {};
    try { results.personal = await sendEmail(personalPayload); } catch (e) { results.personal_error = (e as Error).message; }
    try { results.info = await sendEmail(infoPayload); } catch (e) { results.info_error = (e as Error).message; }

    if (adminEmails.length > 0) {
      const adminPayload: any = {
        from: INFO_FROM,
        to: adminEmails,
        reply_to: d.email,
        subject: `[Booking] ${fullName} — ${d.interest}`,
        html: infoHtml,
      };
      try { results.admin = await sendEmail(adminPayload); } catch (e) { results.admin_error = (e as Error).message; }
    }

    return new Response(JSON.stringify({ success: true, results }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("send-booking-emails error:", err);
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
