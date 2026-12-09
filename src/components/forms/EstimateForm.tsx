"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { z } from "zod";
import { services } from "@/content/services";
import { budgetRanges, propertyTypes, startOptions, timelineOptions } from "@/content/site";
import {
  estimateStep1, estimateStep2, estimateStep3, estimateStep4, fieldErrors, UPLOAD_LIMITS,
  MARKETING_CONSENT_TEXT,
} from "@/lib/validation";
import { newEventId, readConsent, track } from "@/lib/analytics";
import { Checkbox, Honeypot, SelectField, TextArea, TextField } from "./Fields";
import { Turnstile } from "./Turnstile";

const steps = ["Your details", "Property", "Project", "Extras"] as const;
const schemas = [estimateStep1, estimateStep2, estimateStep3, estimateStep4] as const;

type State = {
  firstName: string; lastName: string; email: string; phone: string;
  propertyAddress: string; city: string; state: string; zip: string; propertyType: string; propertyUse: "residential" | "commercial";
  service: string; description: string; budget: string; desiredStart: string; timeline: string;
  notes: string; preferredContact: "phone" | "email" | "text" | "any"; acceptTerms: boolean; marketingOptIn: boolean;
};

const initial: State = {
  firstName: "", lastName: "", email: "", phone: "",
  propertyAddress: "", city: "", state: "IN", zip: "", propertyType: "", propertyUse: "residential",
  service: "", description: "", budget: "", desiredStart: "", timeline: "",
  notes: "", preferredContact: "any", acceptTerms: false, marketingOptIn: false,
};

const DRAFT_KEY = "esi_estimate_draft_v1";

export function EstimateForm({ compact = false, defaultService, defaultCity }: { compact?: boolean; defaultService?: string; defaultCity?: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<State>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [captcha, setCaptcha] = useState("");
  const startedAt = useRef(0);
  const started = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  // Restore an in-progress draft (no files) and preselect ?service=
  useEffect(() => {
    let restored: Partial<State> = {};
    try {
      restored = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "{}");
    } catch { /* ignore */ }
    const svc = params.get("service") ?? defaultService;
    const valid = svc && services.some((s) => s.slug === svc) ? svc : undefined;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from sessionStorage/URL after mount
    setData((d) => ({ ...d, ...restored, acceptTerms: false, ...(valid ? { service: valid } : {}), ...(defaultCity && !restored.city ? { city: defaultCity } : {}) }));
  }, [params, defaultService, defaultCity]);

  useEffect(() => {
    const { acceptTerms: _a, ...draft } = data;
    void _a;
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* ignore */ }
  }, [data]);

  const set = <K extends keyof State>(k: K, v: State[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    if (errors[k as string]) setErrors((e) => ({ ...e, [k as string]: "" }));
    if (!started.current) {
      started.current = true;
      track("estimate_form_start", { form_step: steps[step] });
    }
  };

  const validateStep = (i: number) => {
    const res = (schemas[i] as z.ZodTypeAny).safeParse(data);
    if (!res.success) {
      setErrors(fieldErrors(res.error));
      requestAnimationFrame(() => {
        const first = document.querySelector<HTMLElement>("[aria-invalid='true']");
        first?.focus();
      });
      return false;
    }
    setErrors({});
    return true;
  };

  const next = () => {
    if (!validateStep(step)) return;
    track("estimate_form_step", { form_step: steps[step], step_number: step + 1 });
    setStep((s) => s + 1);
    requestAnimationFrame(() => heading.current?.focus());
  };
  const back = () => {
    setStep((s) => Math.max(0, s - 1));
    requestAnimationFrame(() => heading.current?.focus());
  };

  const onFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    const problems: string[] = [];
    const ok = incoming.filter((f) => {
      if (!UPLOAD_LIMITS.types.includes(f.type)) { problems.push(`${f.name}: unsupported file type`); return false; }
      if (f.size > UPLOAD_LIMITS.maxBytes) { problems.push(`${f.name}: larger than 10 MB`); return false; }
      return true;
    });
    const merged = [...files, ...ok].slice(0, UPLOAD_LIMITS.maxFiles);
    if (files.length + ok.length > UPLOAD_LIMITS.maxFiles) problems.push(`Up to ${UPLOAD_LIMITS.maxFiles} files`);
    setFiles(merged);
    setErrors((e) => ({ ...e, files: problems.join(". ") }));
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < steps.length - 1) return next();
    for (let i = 0; i < schemas.length; i++) {
      if (!validateStep(i)) { setStep(i); return; }
    }
    setSubmitting(true);
    setFormError("");
    const eventId = newEventId("lead");
    const fd = new FormData();
    fd.set("payload", JSON.stringify({ ...data, eventId, elapsedMs: performance.now() - startedAt.current, captchaToken: captcha, pageUrl: window.location.href, adConsent: readConsent().marketing }));
    fd.set("company_website", (e.currentTarget.elements.namedItem("company_website") as HTMLInputElement)?.value ?? "");
    files.forEach((f) => fd.append("files", f));
    try {
      const res = await fetch("/api/estimate", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (json.fieldErrors) setErrors(json.fieldErrors);
        setFormError(json.error ?? "We couldn't send your request. Check your connection and try again.");
        setSubmitting(false);
        return;
      }
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      const service = services.find((s) => s.slug === data.service)?.name ?? data.service;
      router.push(`/estimate/thank-you?inquiry=${encodeURIComponent(json.inquiryId)}&event=${encodeURIComponent(json.eventId ?? eventId)}&service=${encodeURIComponent(service)}`);
    } catch {
      setFormError("We couldn't reach our server. Check your connection and try again.");
      setSubmitting(false);
    }
  };

  const err = (k: string) => errors[k] || undefined;
  const motionProps = reduce ? {} : { initial: { opacity: 0, x: 16 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -16 }, transition: { duration: 0.25 } };

  return (
    <form onSubmit={submit} noValidate className={`relative rounded-sm border border-line bg-surface ${compact ? "p-6 md:p-8" : "p-6 md:p-10"}`} aria-describedby="estimate-note">
      <Honeypot />
      {/* Progress */}
      <ol className="mb-8 grid grid-cols-4 gap-2" aria-label="Form progress">
        {steps.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <span className={`block h-0.5 transition-colors duration-300 ${i <= step ? "bg-gold" : "bg-line"}`} />
            <span className={`mt-2 hidden text-xs font-semibold sm:block ${i === step ? "text-fg" : "text-muted"}`}>
              {i + 1}. {s}
            </span>
          </li>
        ))}
      </ol>
      <h3 ref={heading} tabIndex={-1} className="font-display text-2xl outline-none">
        <span className="sr-only">Step {step + 1} of {steps.length}: </span>{steps[step]}
      </h3>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} {...motionProps} className="mt-6 grid gap-5 sm:grid-cols-2">
          {step === 0 && (
            <>
              <TextField label="First name" name="firstName" required autoComplete="given-name" value={data.firstName} onChange={(e) => set("firstName", e.target.value)} error={err("firstName")} />
              <TextField label="Last name" name="lastName" required autoComplete="family-name" value={data.lastName} onChange={(e) => set("lastName", e.target.value)} error={err("lastName")} />
              <TextField label="Email" name="email" type="email" required autoComplete="email" value={data.email} onChange={(e) => set("email", e.target.value)} error={err("email")} />
              <TextField label="Phone number" name="phone" type="tel" required autoComplete="tel" inputMode="tel" value={data.phone} onChange={(e) => set("phone", e.target.value)} error={err("phone")} />
            </>
          )}
          {step === 1 && (
            <>
              <TextField className="sm:col-span-2" label="Property address" name="propertyAddress" required autoComplete="street-address" value={data.propertyAddress} onChange={(e) => set("propertyAddress", e.target.value)} error={err("propertyAddress")} />
              <TextField label="City" name="city" required autoComplete="address-level2" value={data.city} onChange={(e) => set("city", e.target.value)} error={err("city")} list="esi-cities" />
              <datalist id="esi-cities">{["Indianapolis", "Carmel", "Fishers", "Noblesville", "Fort Wayne", "Evansville", "South Bend", "Hammond", "Gary", "Bloomington", "Lafayette", "Muncie"].map((c) => <option key={c} value={c} />)}</datalist>
              <div className="grid grid-cols-2 gap-4">
                <TextField label="State" name="state" required autoComplete="address-level1" maxLength={2} value={data.state} onChange={(e) => set("state", e.target.value.toUpperCase())} error={err("state")} />
                <TextField label="ZIP code" name="zip" required autoComplete="postal-code" inputMode="numeric" value={data.zip} onChange={(e) => set("zip", e.target.value)} error={err("zip")} />
              </div>
              <SelectField label="Property type" name="propertyType" required options={propertyTypes} value={data.propertyType} onChange={(e) => set("propertyType", e.target.value)} error={err("propertyType")} />
              <fieldset>
                <legend className="field-label">Property use</legend>
                <div className="flex gap-6 pt-2">
                  {(["residential", "commercial"] as const).map((u) => (
                    <label key={u} className="flex items-center gap-2 capitalize">
                      <input type="radio" name="propertyUse" value={u} checked={data.propertyUse === u} onChange={() => set("propertyUse", u)} className="accent-[#7e5b1f]" /> {u}
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}
          {step === 2 && (
            <>
              <SelectField className="sm:col-span-2" label="Service" name="service" required options={services.map((s) => ({ value: s.slug, label: s.name }))} value={data.service} onChange={(e) => set("service", e.target.value)} error={err("service")} />
              <TextArea className="sm:col-span-2" label="Project description" name="description" required rows={5}
                hint="What would you like done? Include rough sizes, rooms involved and anything you already know you want."
                value={data.description} onChange={(e) => set("description", e.target.value)} error={err("description")} />
              <SelectField label="Estimated budget" name="budget" required options={budgetRanges} value={data.budget} onChange={(e) => set("budget", e.target.value)} error={err("budget")} />
              <SelectField label="Desired start" name="desiredStart" required options={startOptions} value={data.desiredStart} onChange={(e) => set("desiredStart", e.target.value)} error={err("desiredStart")} />
              <SelectField className="sm:col-span-2" label="Preferred completion timeline" name="timeline" required options={timelineOptions} value={data.timeline} onChange={(e) => set("timeline", e.target.value)} error={err("timeline")} />
            </>
          )}
          {step === 3 && (
            <>
              <div className="sm:col-span-2">
                <span className="field-label">Photos and documents <span className="font-normal text-muted">(optional)</span></span>
                <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-sm border border-dashed border-line bg-canvas px-4 py-7 text-center hover:border-accent-fg focus-within:border-accent-fg">
                  <span className="font-semibold">Add property photos, plans or documents</span>
                  <span className="text-sm text-muted">JPG, PNG, WEBP, HEIC or PDF. Up to {UPLOAD_LIMITS.maxFiles} files, 10 MB each.</span>
                  <input type="file" multiple accept={UPLOAD_LIMITS.types.join(",")} className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
                </label>
                {errors.files && <p className="field-error" role="alert">{errors.files}</p>}
                {files.length > 0 && (
                  <ul className="mt-3 divide-y divide-line border-y border-line text-sm">
                    {files.map((f, i) => (
                      <li key={`${f.name}-${i}`} className="flex items-center justify-between py-2">
                        <span className="truncate">{f.name} <span className="text-muted">({(f.size / 1024 / 1024).toFixed(1)} MB)</span></span>
                        <button type="button" className="ml-4 text-danger underline" onClick={() => setFiles(files.filter((_, j) => j !== i))}>Remove<span className="sr-only"> {f.name}</span></button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <TextArea className="sm:col-span-2" label="Additional notes" name="notes" rows={3} value={data.notes} onChange={(e) => set("notes", e.target.value)} error={err("notes")} />
              <fieldset className="sm:col-span-2">
                <legend className="field-label">Preferred contact method</legend>
                <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
                  {([["phone", "Phone call"], ["text", "Text message"], ["email", "Email"], ["any", "Any"]] as const).map(([v, l]) => (
                    <label key={v} className="flex items-center gap-2"><input type="radio" name="preferredContact" value={v} checked={data.preferredContact === v} onChange={() => set("preferredContact", v)} className="accent-[#7e5b1f]" /> {l}</label>
                  ))}
                </div>
              </fieldset>
              <div className="space-y-4 sm:col-span-2">
                <Checkbox name="acceptTerms" checked={data.acceptTerms} onChange={(v) => set("acceptTerms", v)} error={err("acceptTerms")}
                  label={<>I agree to the <Link href="/privacy-policy" className="underline" target="_blank">Privacy Policy</Link> and <Link href="/terms" className="underline" target="_blank">Terms &amp; Conditions</Link>, and to be contacted about this request by my preferred method. <span className="text-danger" aria-hidden>*</span></>} />
                <Checkbox name="marketingOptIn" checked={data.marketingOptIn} onChange={(v) => set("marketingOptIn", v)} label={MARKETING_CONSENT_TEXT} />
              </div>
              <div className="sm:col-span-2"><Turnstile onToken={setCaptcha} /></div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {formError && <p className="mt-6 rounded-xs border border-danger/40 bg-danger/5 p-3 text-sm text-danger" role="alert">{formError}</p>}

      <div className="mt-8 flex items-center justify-between gap-4">
        {step > 0 ? <button type="button" onClick={back} className="btn btn-outline">Back</button> : <span />}
        <button type="submit" className="btn btn-gold" disabled={submitting}>
          {step < steps.length - 1 ? "Continue" : submitting ? "Sending request…" : "Send estimate request"}
        </button>
      </div>
      <p id="estimate-note" className="mt-6 text-sm text-muted">
        Free and no obligation. Estimates are prepared after we assess your project — we never quote a fixed price sight unseen.
      </p>
    </form>
  );
}
