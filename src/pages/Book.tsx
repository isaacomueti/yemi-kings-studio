import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { CalendarIcon, MapPin, Phone, Clock, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { YkHeader } from "@/components/yk/Header";
import { YkFooter } from "@/components/yk/Footer";
import { SEO } from "@/components/seo/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const SERVICES = [
  { id: "portrait", title: "Portrait — Studio & Outdoor", body: "A directed sitting to find your most honest expression. Hand-finished, print ready." },
  { id: "editorial", title: "Editorial & Fashion", body: "Magazine-grade stories with concept, styling and post-production." },
  { id: "wedding", title: "Wedding & Engagement", body: "Documentary coverage that keeps the magic of the day intact." },
  { id: "family", title: "Family & Generational Portraits", body: "Multi-generation portraiture made to be hung on a wall." },
  { id: "corporate", title: "Corporate / Brand Headshots", body: "Polished individual and team portraits for press kits and websites." },
  { id: "event", title: "Event Coverage", body: "Conferences, launches and milestone celebrations — discreet and complete." },
  { id: "film", title: "Film & Documentary Direction", body: "Short-form documentary and brand films directed by Yemi Kings." },
  { id: "mentorship", title: "Photography Mentorship", body: "1-on-1 workshops and creative direction sessions for emerging photographers." },
];

const TIMES = ["Morning (9am–12pm)", "Afternoon (12pm–4pm)", "Evening (4pm–8pm)"];

const PRICING_OPTIONS = [
  { id: "per_session", title: "Per session", body: "Flat fee for the whole shoot." },
  { id: "per_photo", title: "Per photo", body: "Pay only for the final photos you keep." },
  { id: "either", title: "I'm flexible", body: "Let Yemi Kings Team recommend what suits the shoot." },
] as const;

export default function Book() {
  const [searchParams] = useSearchParams();
  const [services, setServices] = useState<string[]>([SERVICES[0].id]);

  useEffect(() => {
    const list = searchParams.get("services");
    if (list) {
      const ids = list.split(",").map((s) => s.trim()).filter((id) => SERVICES.some((x) => x.id === id));
      if (ids.length) {
        setServices(ids);
        return;
      }
    }
    const s = searchParams.get("service");
    if (s && SERVICES.some((x) => x.id === s)) setServices([s]);
  }, [searchParams]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState<Date | undefined>();
  const [time, setTime] = useState<string>(TIMES[0]);
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [pricingPreference, setPricingPreference] = useState<string>("per_session");
  const [pricingNote, setPricingNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const remaining = useMemo(() => SERVICES.filter((s) => !services.includes(s.id)), [services]);
  const addService = (id: string) => {
    if (id && !services.includes(id)) setServices([...services, id]);
  };
  const removeService = (id: string) => {
    setServices((prev) => (prev.length > 1 ? prev.filter((x) => x !== id) : prev));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      toast.error("Name, email and phone are required.");
      return;
    }
    if (services.length === 0) {
      toast.error("Pick at least one service.");
      return;
    }
    setSubmitting(true);
    const serviceLabel = services
      .map((id) => SERVICES.find((s) => s.id === id)?.title || id)
      .join(", ");
    const { error } = await supabase.from("booking_requests").insert([
      {
        service: serviceLabel,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        preferred_date: date ? format(date, "yyyy-MM-dd") : null,
        preferred_time: time,
        location: location.trim() || null,
        notes: notes.trim() || null,
        pricing_preference: pricingPreference,
        pricing_note: pricingNote.trim() || null,
      },
    ]);
    setSubmitting(false);
    if (error) {
      toast.error("Could not send — please try again or call the studio.");
      return;
    }
    toast.success("Booking received. Yemi's team will be in touch shortly.");
    setDone(true);
  };

  return (
    <div className="relative bg-background text-foreground min-h-screen">
      <SEO
        title="Book a Session — Yemi Kings"
        description="Book a portrait, editorial, wedding, family, event or mentorship session with Yemi Kings Studios in Lagos."
        path="/book"
      />
      <YkHeader />

      <main className="pt-32 pb-24">
        <section className="container-yk text-center mb-16">
          <span className="yk-eyebrow mb-5 justify-center">Book a session</span>
          <h1
            className="font-display text-foreground m-0"
            style={{ fontWeight: 400, fontSize: "clamp(36px,5.4vw,84px)", lineHeight: 1.02, letterSpacing: "-0.015em" }}
          >
            Let's make something <em className="italic">timeless</em>.
          </h1>
          <p className="max-w-2xl mx-auto mt-6 font-body text-[16px] leading-[1.78] text-[hsl(var(--yk-muted))]">
            Tell Yemi about your shoot and the date you have in mind. Every enquiry is reviewed personally and you'll receive a reply within 24 hours.
          </p>
        </section>

        {/* Services grid */}
        <section className="container-yk mb-20">
          <div className="text-center mb-8">
            <span className="yk-eyebrow mb-4 justify-center">Choose one or more</span>
            <p className="m-0 font-body text-[14px] text-[hsl(var(--yk-muted))]">Tap a service to add it to your enquiry.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[clamp(12px,1.4vw,18px)]">
            {SERVICES.map((s, i) => {
              const isOn = services.includes(s.id);
              return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (isOn) removeService(s.id);
                  else addService(s.id);
                  document.getElementById("booking-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className={cn(
                  "text-left border rounded-[3px] bg-card p-5 transition-colors",
                  isOn ? "border-foreground/60" : "border-white/10 hover:border-white/30"
                )}
                style={{
                  boxShadow: isOn
                    ? `inset 0 0 0 1px hsl(var(--yk-blue) / 0.4), 0 0 24px hsl(var(--yk-red) / 0.18)`
                    : undefined,
                }}
              >
                <div className="flex items-start justify-between">
                  <span className="font-display text-[18px] text-[hsl(34_6%_50%)]">{String(i + 1).padStart(2, "0")}</span>
                  <span
                    className="text-[10px] uppercase tracking-[0.18em] px-2 py-0.5 rounded-sm"
                    style={{
                      background: isOn ? "rgba(255,255,255,0.92)" : "transparent",
                      color: isOn ? "#0a0b11" : "hsl(var(--yk-muted))",
                      border: isOn ? "none" : "1px solid rgba(255,255,255,0.18)",
                    }}
                  >
                    {isOn ? "Added" : "Add"}
                  </span>
                </div>
                <h3 className="mt-2 mb-2 font-display text-[20px] leading-[1.15] text-foreground">{s.title}</h3>
                <p className="m-0 font-body text-[13.5px] leading-[1.6] text-[hsl(var(--yk-muted))]">{s.body}</p>
              </button>
              );
            })}
          </div>
        </section>

        {/* Form */}
        <section id="booking-form" className="container-yk grid grid-cols-1 lg:grid-cols-2 gap-[clamp(40px,6vw,80px)]">
          <div className="space-y-8">
            <h2 className="font-display text-foreground m-0" style={{ fontSize: "clamp(26px,3.4vw,44px)", letterSpacing: "-0.01em" }}>
              Studio details
            </h2>
            <div className="space-y-5 font-body text-[15px] text-[hsl(34_12%_78%)]">
              <div className="flex gap-3">
                <MapPin className="h-5 w-5 mt-0.5 text-[hsl(var(--yk-red))]" />
                <div>
                  <div className="text-foreground">Yemi Kings Studios</div>
                  <div>20b Cornelius Odinjor Crescent, Lagos 105102</div>
                </div>
              </div>
              <div className="flex gap-3">
                <Phone className="h-5 w-5 mt-0.5 text-[hsl(var(--yk-blue))]" />
                <a href="tel:+2340000000000" className="no-underline text-foreground hover:opacity-80">0800 000 0000</a>
              </div>
              <div className="flex gap-3">
                <Clock className="h-5 w-5 mt-0.5 text-[hsl(var(--yk-red))]" />
                <div>Open daily · 9:00 — 20:00</div>
              </div>
            </div>
            <div className="text-[12.5px] uppercase tracking-[0.22em] text-[hsl(var(--yk-muted))] border-t border-white/10 pt-6">
              Prefer email? <a className="text-foreground underline" href="mailto:hello@example.com">hello@example.com</a>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-5 bg-card border border-white/10 p-6 md:p-8 rounded-[3px]">
            {done ? (
              <div className="text-center py-10">
                <h3 className="font-display text-3xl text-foreground mb-3">Thank you.</h3>
                <p className="text-[hsl(var(--yk-muted))]">Your booking request was received. We'll be in touch within 24 hours.</p>
                <Button type="button" variant="outline" className="mt-6" onClick={() => { setDone(false); setFullName(""); setEmail(""); setPhone(""); setDate(undefined); setLocation(""); setNotes(""); }}>
                  Book another session
                </Button>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label>Services ({services.length})</Label>
                  <div className="flex flex-wrap gap-2 p-2 min-h-[44px] bg-background border border-white/15 rounded-sm">
                    {services.map((id) => {
                      const s = SERVICES.find((x) => x.id === id);
                      if (!s) return null;
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1.5 text-[12px] text-foreground bg-white/8 border border-white/15 rounded-sm pl-2.5 pr-1 py-1"
                        >
                          {s.title}
                          {services.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeService(id)}
                              aria-label={`Remove ${s.title}`}
                              className="h-5 w-5 inline-flex items-center justify-center rounded-sm hover:bg-white/10"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </span>
                      );
                    })}
                  </div>
                  {remaining.length > 0 && (
                    <select
                      value=""
                      onChange={(e) => { if (e.target.value) addService(e.target.value); }}
                      className="w-full bg-background border border-white/15 rounded-sm px-3 py-2 text-foreground text-[13px]"
                    >
                      <option value="" className="bg-background">+ Add another service…</option>
                      {remaining.map((s) => (
                        <option key={s.id} value={s.id} className="bg-background">{s.title}</option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>How would you like to be billed?</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {PRICING_OPTIONS.map((p) => {
                      const on = pricingPreference === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPricingPreference(p.id)}
                          className={cn(
                            "text-left border rounded-[3px] p-3 transition-colors bg-background",
                            on ? "border-foreground/60" : "border-white/15 hover:border-white/30"
                          )}
                          style={{
                            boxShadow: on ? `inset 0 0 0 1px hsl(var(--yk-blue) / 0.4)` : undefined,
                          }}
                        >
                          <div className="font-body text-[13px] text-foreground">{p.title}</div>
                          <div className="font-body text-[11.5px] text-[hsl(var(--yk-muted))] mt-0.5 leading-snug">{p.body}</div>
                        </button>
                      );
                    })}
                  </div>
                  <Input
                    placeholder="Anything specific? (e.g. ~20 photos)"
                    value={pricingNote}
                    onChange={(e) => setPricingNote(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="b-name">Full name</Label>
                    <Input id="b-name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="b-phone">Phone</Label>
                    <Input id="b-phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="b-email">Email</Label>
                  <Input id="b-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Preferred date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {date ? format(date, "PPP") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={setDate}
                          initialFocus
                          disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                          className={cn("p-3 pointer-events-auto")}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label>Preferred time</Label>
                    <select
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full bg-background border border-white/15 rounded-sm px-3 py-2 text-foreground"
                    >
                      {TIMES.map((t) => (
                        <option key={t} value={t} className="bg-background">{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="b-loc">Location (optional)</Label>
                  <Input id="b-loc" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Studio, on-location, or city" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="b-notes">Tell us about your shoot</Label>
                  <Textarea id="b-notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="People involved, mood, references, etc." />
                </div>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full font-body text-[12px] uppercase tracking-[0.22em] yk-cta-glow bg-[rgba(12,13,18,0.5)] hover:bg-[rgba(20,21,28,0.7)] text-foreground py-6"
                >
                  {submitting ? "Sending…" : "Request booking"}
                </Button>
              </>
            )}
          </form>
        </section>
      </main>

      <YkFooter />
    </div>
  );
}