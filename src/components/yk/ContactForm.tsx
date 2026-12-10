import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const SHOOT_TYPES = ["Portrait Session", "Event or Wedding", "Editorial / Commercial", "Other"];

export function ContactForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    type: SHOOT_TYPES[0],
    date: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [contact, setContact] = useState("hello@example.com");

  useEffect(() => {
    supabase
      .from("app_settings")
      .select("contact_email")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }: any) => {
        if (data?.contact_email) setContact(data.contact_email);
      });
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      toast.error("Name, email and phone are required.");
      return;
    }
    setSubmitting(true);
    const [first, ...rest] = form.name.trim().split(/\s+/);
    const last = rest.join(" ") || "—";
    const composedMessage = [
      `Shoot type: ${form.type}`,
      form.date ? `Preferred date: ${form.date}` : null,
      form.message ? `Notes:\n${form.message}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const { error } = await supabase.functions.invoke("submit-application", {
      body: {
        first_name: first,
        last_name: last,
        email: form.email.trim(),
        phone: form.phone.trim(),
        interest: "General",
        message: composedMessage,
      },
    });
    setSubmitting(false);
    if (error) {
      toast.error("Could not send — please try again or email directly.");
      return;
    }
    toast.success("Enquiry received. I'll be in touch personally.");
    setForm({ name: "", email: "", phone: "", type: SHOOT_TYPES[0], date: "", message: "" });
  };

  const inputCls =
    "w-full bg-transparent border-0 border-b border-white/15 focus:border-foreground/70 outline-none py-3 font-body text-[15px] text-foreground placeholder:text-[hsl(34_8%_45%)] transition-colors";

  return (
    <section
      id="contact"
      data-screen-label="Contact"
      className="relative z-10 bg-card"
      style={{ padding: "clamp(80px,13vh,170px) 0" }}
    >
      <div className="container-yk grid grid-cols-1 lg:grid-cols-2 gap-[clamp(40px,6vw,90px)] items-start">
        <div>
          <span className="yk-eyebrow mb-6">Book a session</span>
          <h2 className="m-0 mb-6 font-display text-foreground" style={{ fontWeight: 400, fontSize: "clamp(34px,5vw,76px)", lineHeight: 1.02, letterSpacing: "-0.015em" }}>
            Let's make something <em className="italic">timeless</em>.
          </h2>
          <p className="m-0 mb-11 max-w-md font-body text-[16px] leading-[1.78] text-[hsl(34_12%_70%)]">
            Tell me a little about your shoot and the date you have in mind. I reply to every enquiry personally.
          </p>
          <div className="flex flex-col gap-6">
            <div>
              <div className="font-body text-[10.5px] uppercase tracking-[0.26em] text-[hsl(34_8%_55%)] mb-2">Email</div>
              <a href={`mailto:${contact}`} className="font-display text-2xl text-foreground no-underline hover:opacity-80">
                {contact}
              </a>
            </div>
            <div>
              <div className="font-body text-[10.5px] uppercase tracking-[0.26em] text-[hsl(34_8%_55%)] mb-2">Studio</div>
              <div className="font-display text-2xl text-foreground">Lagos — available worldwide</div>
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-6">
          <input
            className={inputCls}
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            type="email"
            className={inputCls}
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            className={inputCls}
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <select
              className={`${inputCls} appearance-none`}
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              {SHOOT_TYPES.map((t) => (
                <option key={t} value={t} className="bg-card text-foreground">
                  {t}
                </option>
              ))}
            </select>
            <input
              type="date"
              className={inputCls}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <textarea
            rows={4}
            className={`${inputCls} resize-none`}
            placeholder="Tell me about your shoot…"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
          <button
            type="submit"
            disabled={submitting}
            className="self-start mt-4 font-body text-[12px] uppercase tracking-[0.22em] text-foreground px-9 py-4 rounded-sm yk-cta-glow bg-[rgba(12,13,18,0.5)] hover:bg-[rgba(20,21,28,0.7)] transition-colors disabled:opacity-60"
          >
            {submitting ? "Sending…" : "Send enquiry"}
          </button>
        </form>
      </div>
    </section>
  );
}