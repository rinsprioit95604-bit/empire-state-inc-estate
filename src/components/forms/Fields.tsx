"use client";

import { useId } from "react";

type Base = { label: string; name: string; error?: string; hint?: string; required?: boolean; className?: string };

export function TextField({ label, name, error, hint, required, className = "", ...rest }: Base & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">{label}{required && <span className="text-danger" aria-hidden> *</span>}</label>
      <input id={id} name={name} required={required} aria-invalid={error ? true : undefined}
        aria-describedby={[error && `${id}-e`, hint && `${id}-h`].filter(Boolean).join(" ") || undefined}
        className="field" {...rest} />
      {hint && !error && <p id={`${id}-h`} className="field-hint">{hint}</p>}
      {error && <p id={`${id}-e`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export function TextArea({ label, name, error, hint, required, className = "", ...rest }: Base & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">{label}{required && <span className="text-danger" aria-hidden> *</span>}</label>
      <textarea id={id} name={name} required={required} aria-invalid={error ? true : undefined}
        aria-describedby={[error && `${id}-e`, hint && `${id}-h`].filter(Boolean).join(" ") || undefined}
        className="field" {...rest} />
      {hint && !error && <p id={`${id}-h`} className="field-hint">{hint}</p>}
      {error && <p id={`${id}-e`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export function SelectField({ label, name, error, hint, required, options, placeholder = "Select…", className = "", ...rest }:
  Base & { options: (string | { value: string; label: string })[]; placeholder?: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">{label}{required && <span className="text-danger" aria-hidden> *</span>}</label>
      <select id={id} name={name} required={required} aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} className="field" {...rest}>
        <option value="">{placeholder}</option>
        {options.map((o) => typeof o === "string"
          ? <option key={o} value={o}>{o}</option>
          : <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {hint && !error && <p id={`${id}-h`} className="field-hint">{hint}</p>}
      {error && <p id={`${id}-e`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export function Checkbox({ label, name, error, checked, onChange }: { label: React.ReactNode; name: string; error?: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex items-start gap-3 text-[0.95rem]">
        <input id={id} name={name} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined}
          className="mt-1 h-4 w-4 shrink-0 accent-[#8a6d3b]" />
        <span>{label}</span>
      </label>
      {error && <p id={`${id}-e`} className="field-error ml-7" role="alert">{error}</p>}
    </div>
  );
}

/** Invisible to people, tempting to bots. Submissions with a value are silently dropped server-side. */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>Leave this field empty<input type="text" name="company_website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}
