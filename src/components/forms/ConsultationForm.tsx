"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { consultationSchema, fieldErrors, MARKETING_CONSENT_TEXT } from "@/lib/validation";
import { services } from "@/content/services";
import { newEventId, readConsent, track } from "@/lib/analytics";
import { Checkbox, Honeypot, SelectField, TextArea, TextField } from "./Fields";
import { Turnstile } from "./Turnstile";

const windows = [
  { value: "morning", label: "Morning (8–11am)" }, { value: "midday", label: "Midday (11am–1pm)" },
  { value: "afternoon", label: "Afternoon (1–5pm)" }, { value: "evening", label: "Early evening (5–7pm)" }, { value: "flexible", label: "Flexible" },
];

export function ConsultationForm() {
  const [v, setV] = useState({
    firstName: "", lastName: "", email: "", phone: "", service: "", city: "", address: "",
    requestedDate: "", requestedWindow: "flexible", meetingMode: "onsite", notes: "", acceptTerms: false, marketingOptIn: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [ref, setRef] = useState("");
  const [captcha, setCaptcha] = useState("");
  const started = useRef(0);
  const [minDate, setMinDate] = useState("");
  useEffect(() => {
    const d = new Date(); d.setDate(d.getDate() + 1);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- date depends on the visitor's clock
    setMinDate(d.toISOString().slice(0, 10));
  }, []);
  const set = (k: keyof typeof v, val: string | boolean) => { setV((s) => ({ ...s, [k]: val })); setErrors((e) => ({ ...e, [k]: "" })); };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = consultationSchema.safeParse(v);
    if (!res.success) { setErrors(fieldErrors(res.error)); return; }
    if (minDate && v.requestedDate < minDate) { setErrors({ requestedDate: "Choose a date from tomorrow onward" }); return; }
    setStatus("sending");
    const eventId = newEventId("sched");
    const honeypot = (e.currentTarget.elements.namedItem("company_website") as HTMLInputElement)?.value ?? "";
    try {
      const r = await fetch("/api/consultation", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...v, eventId, company_website: honeypot, elapsedMs: performance.now() - started.current, captchaToken: captcha, adConsent: readConsent().marketing }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setStatus("error"); setMsg(j.error ?? "We couldn't send your request."); if (j.fieldErrors) setErrors(j.fieldErrors); return; }
      track("schedule", { form_name: "consultation", service: v.service }, { eventId: j.eventId ?? eventId, once: true });
      setRef(j.inquiryId ?? "");
      setStatus("sent");
    } catch {
      setStatus("error");
      setMsg("We couldn't reach our server. Check your connection and try again.");
    }
  };

  if (status === "sent") {
    return (
      <div className="rounded-sm border border-line bg-surface p-8" role="status">
        <h2 className="font-display text-2xl">Consultation requested.</h2>
        {ref && ref !== "ESI-RECEIVED" && <p className="mt-3">Reference: <b className="text-accent-fg">{ref}</b></p>}
        <p className="mt-3 text-muted">This is a request, not a confirmed booking. We&apos;ll contact you to confirm a time that works.</p>
        <Link href="/register" className="btn btn-gold mt-6">Create an account to track it</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="relative grid gap-5 rounded-sm border border-line bg-surface p-6 sm:grid-cols-2 md:p-8">
      <Honeypot />
      <TextField label="First name" name="firstName" required autoComplete="given-name" value={v.firstName} onChange={(e) => set("firstName", e.target.value)} error={errors.firstName} />
      <TextField label="Last name" name="lastName" required autoComplete="family-name" value={v.lastName} onChange={(e) => set("lastName", e.target.value)} error={errors.lastName} />
      <TextField label="Email" name="email" type="email" required autoComplete="email" value={v.email} onChange={(e) => set("email", e.target.value)} error={errors.email} />
      <TextField label="Phone" name="phone" type="tel" required autoComplete="tel" value={v.phone} onChange={(e) => set("phone", e.target.value)} error={errors.phone} />
      <SelectField className="sm:col-span-2" label="Project type" name="service" required options={services.map((s) => ({ value: s.slug, label: s.name }))} value={v.service} onChange={(e) => set("service", e.target.value)} error={errors.service} />
      <TextField label="City" name="city" required list="esi-cities-c" value={v.city} onChange={(e) => set("city", e.target.value)} error={errors.city} />
      <datalist id="esi-cities-c">{["Indianapolis", "Carmel", "Fishers", "Noblesville", "Fort Wayne", "Evansville", "South Bend", "Hammond", "Gary", "Bloomington", "Lafayette", "Muncie"].map((c) => <option key={c} value={c} />)}</datalist>
      <TextField label="Street address (optional)" name="address" autoComplete="street-address" value={v.address} onChange={(e) => set("address", e.target.value)} />
      <TextField label="Preferred date" name="requestedDate" type="date" required min={minDate || undefined} value={v.requestedDate} onChange={(e) => set("requestedDate", e.target.value)} error={errors.requestedDate} />
      <SelectField label="Preferred time" name="requestedWindow" required options={windows} value={v.requestedWindow} onChange={(e) => set("requestedWindow", e.target.value)} placeholder="Choose a time" />
      <fieldset className="sm:col-span-2">
        <legend className="field-label">Meeting type</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
          {([["onsite", "At my home"], ["phone", "Phone call"], ["video", "Video call"]] as const).map(([val, l]) => (
            <label key={val} className="flex items-center gap-2"><input type="radio" name="meetingMode" checked={v.meetingMode === val} onChange={() => set("meetingMode", val)} className="accent-[#8a6d3b]" /> {l}</label>
          ))}
        </div>
      </fieldset>
      <TextArea className="sm:col-span-2" label="Anything we should know? (optional)" name="notes" rows={3} value={v.notes} onChange={(e) => set("notes", e.target.value)} />
      <div className="space-y-4 sm:col-span-2">
        <Checkbox name="acceptTerms" checked={v.acceptTerms} onChange={(c) => set("acceptTerms", c)} error={errors.acceptTerms}
          label={<>I agree to the <Link href="/privacy-policy" className="underline">Privacy Policy</Link> and <Link href="/terms" className="underline">Terms</Link>, and to be contacted about this request. <span className="text-danger" aria-hidden>*</span></>} />
        <Checkbox name="marketingOptIn" checked={v.marketingOptIn} onChange={(c) => set("marketingOptIn", c)} label={MARKETING_CONSENT_TEXT} />
      </div>
      <div className="sm:col-span-2"><Turnstile onToken={setCaptcha} /></div>
      {status === "error" && <p className="sm:col-span-2 text-sm text-danger" role="alert">{msg}</p>}
      <div className="sm:col-span-2">
        <button type="submit" className="btn btn-gold" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Request consultation"}</button>
      </div>
    </form>
  );
}
