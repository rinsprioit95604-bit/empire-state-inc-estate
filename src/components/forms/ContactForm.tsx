"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { contactSchema, fieldErrors } from "@/lib/validation";
import { newEventId, track } from "@/lib/analytics";
import { Checkbox, Honeypot, TextArea, TextField } from "./Fields";
import { Turnstile } from "./Turnstile";

export function ContactForm() {
  const [v, setV] = useState({ name: "", email: "", phone: "", subject: "", message: "", acceptPrivacy: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [captcha, setCaptcha] = useState("");
  const started = useRef(0);
  const set = (k: keyof typeof v, val: string | boolean) => { setV((s) => ({ ...s, [k]: val })); setErrors((e) => ({ ...e, [k]: "" })); };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = contactSchema.safeParse(v);
    if (!res.success) { setErrors(fieldErrors(res.error)); return; }
    setStatus("sending");
    const eventId = newEventId("contact");
    const honeypot = (e.currentTarget.elements.namedItem("company_website") as HTMLInputElement)?.value ?? "";
    try {
      const r = await fetch("/api/contact", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...v, company_website: honeypot, elapsedMs: performance.now() - started.current, captchaToken: captcha }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setStatus("error"); setMsg(j.error ?? "We couldn't send your message. Please try again."); if (j.fieldErrors) setErrors(j.fieldErrors); return; }
      track("contact", { form_name: "contact" }, { eventId, once: true });
      setStatus("sent");
    } catch {
      setStatus("error");
      setMsg("We couldn't reach our server. Check your connection and try again.");
    }
  };

  if (status === "sent") {
    return (
      <div className="rounded-sm border border-line bg-white p-8" role="status">
        <h2 className="font-display text-2xl">Message sent.</h2>
        <p className="mt-3 text-stone-dark">Thanks, {v.name.split(" ")[0]}. We&apos;ll reply by email{v.phone ? " or phone" : ""} soon.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="relative grid gap-5 rounded-sm border border-line bg-white p-6 sm:grid-cols-2 md:p-8">
      <Honeypot />
      <TextField label="Name" name="name" required autoComplete="name" value={v.name} onChange={(e) => set("name", e.target.value)} error={errors.name} />
      <TextField label="Email" name="email" type="email" required autoComplete="email" value={v.email} onChange={(e) => set("email", e.target.value)} error={errors.email} />
      <TextField label="Phone (optional)" name="phone" type="tel" autoComplete="tel" value={v.phone} onChange={(e) => set("phone", e.target.value)} error={errors.phone} />
      <TextField label="Subject (optional)" name="subject" value={v.subject} onChange={(e) => set("subject", e.target.value)} />
      <TextArea className="sm:col-span-2" label="Message" name="message" required rows={6} value={v.message} onChange={(e) => set("message", e.target.value)} error={errors.message} />
      <div className="sm:col-span-2">
        <Checkbox name="acceptPrivacy" checked={v.acceptPrivacy} onChange={(c) => set("acceptPrivacy", c)} error={errors.acceptPrivacy}
          label={<>I agree to the <Link href="/privacy-policy" className="underline">Privacy Policy</Link>. <span className="text-danger" aria-hidden>*</span></>} />
      </div>
      <div className="sm:col-span-2"><Turnstile onToken={setCaptcha} /></div>
      {status === "error" && <p className="sm:col-span-2 text-sm text-danger" role="alert">{msg}</p>}
      <div className="sm:col-span-2">
        <button type="submit" className="btn btn-gold" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"}</button>
      </div>
    </form>
  );
}
