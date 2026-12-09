"use client";

import { useActionState } from "react";
import { TextArea, TextField } from "@/components/forms/Fields";
import { addAddress, changePassword, sendMessage, updatePreferences, updateProfile, type FormState } from "@/app/(portal)/dashboard/actions";

const init: FormState = {};

function Feedback({ s }: { s: FormState }) {
  if (s.error) return <p role="alert" className="text-sm text-danger">{s.error}</p>;
  if (s.message) return <p role="status" className="text-sm text-success">{s.message}</p>;
  return null;
}

export function ProfileForm({ initial }: { initial: { first_name: string; last_name: string; phone: string; email: string } }) {
  const [s, a, pending] = useActionState(updateProfile, init);
  return (
    <form action={a} className="grid gap-5 sm:grid-cols-2">
      <TextField label="First name" name="first_name" defaultValue={initial.first_name} autoComplete="given-name" required error={s.fieldErrors?.first_name} />
      <TextField label="Last name" name="last_name" defaultValue={initial.last_name} autoComplete="family-name" required error={s.fieldErrors?.last_name} />
      <TextField label="Phone" name="phone" type="tel" defaultValue={initial.phone} autoComplete="tel" error={s.fieldErrors?.phone} />
      <TextField label="Email" name="email_display" defaultValue={initial.email} disabled hint="Contact us to change your login email." />
      <div className="flex items-center gap-4 sm:col-span-2"><button className="btn btn-dark" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button><Feedback s={s} /></div>
    </form>
  );
}

export function PreferencesForm({ initial }: { initial: { preferred_contact_method: string; marketing_email_opt_in: boolean } }) {
  const [s, a, pending] = useActionState(updatePreferences, init);
  return (
    <form action={a} className="space-y-5">
      <fieldset>
        <legend className="field-label">Preferred contact method</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
          {[["phone", "Phone"], ["text", "Text"], ["email", "Email"], ["any", "Any"]].map(([v, l]) => (
            <label key={v} className="flex items-center gap-2"><input type="radio" name="preferred_contact_method" value={v} defaultChecked={initial.preferred_contact_method === v} className="accent-[#7e5b1f]" /> {l}</label>
          ))}
        </div>
      </fieldset>
      <label className="flex items-start gap-3"><input type="checkbox" name="marketing_email_opt_in" defaultChecked={initial.marketing_email_opt_in} className="mt-1 h-4 w-4 accent-[#7e5b1f]" /> <span>Send me occasional emails about home projects and offers. (You can unsubscribe at any time.)</span></label>
      <div className="flex items-center gap-4"><button className="btn btn-dark" disabled={pending}>{pending ? "Saving…" : "Save preferences"}</button><Feedback s={s} /></div>
    </form>
  );
}

export function AddressForm() {
  const [s, a, pending] = useActionState(addAddress, init);
  return (
    <form action={a} className="grid gap-4 sm:grid-cols-6">
      <TextField className="sm:col-span-2" label="Label (optional)" name="label" placeholder="Home, Rental…" />
      <TextField className="sm:col-span-4" label="Street address" name="street" required autoComplete="street-address" error={s.fieldErrors?.street} />
      <TextField className="sm:col-span-3" label="City" name="city" required autoComplete="address-level2" error={s.fieldErrors?.city} />
      <TextField className="sm:col-span-1" label="State" name="state" defaultValue="IN" maxLength={2} required error={s.fieldErrors?.state} />
      <TextField className="sm:col-span-2" label="ZIP" name="zip" required inputMode="numeric" autoComplete="postal-code" error={s.fieldErrors?.zip} />
      <div className="flex items-center gap-4 sm:col-span-6"><button className="btn btn-outline" disabled={pending}>{pending ? "Saving…" : "Add address"}</button><Feedback s={s} /></div>
    </form>
  );
}

export function PasswordForm() {
  const [s, a, pending] = useActionState(changePassword, init);
  return (
    <form action={a} className="grid gap-5 sm:grid-cols-2">
      <TextField label="New password" name="password" type="password" autoComplete="new-password" required error={s.fieldErrors?.password} />
      <TextField label="Confirm new password" name="confirm" type="password" autoComplete="new-password" required error={s.fieldErrors?.confirm} />
      <div className="flex items-center gap-4 sm:col-span-2"><button className="btn btn-outline" disabled={pending}>{pending ? "Updating…" : "Change password"}</button><Feedback s={s} /></div>
    </form>
  );
}

export function MessageForm() {
  const [s, a, pending] = useActionState(sendMessage, init);
  return (
    <form action={a} className="space-y-4" key={s.ok ? "sent" : "draft"}>
      <TextField label="Subject (optional)" name="subject" />
      <TextArea label="Message" name="message" rows={5} required error={s.fieldErrors?.message} />
      <div className="flex items-center gap-4"><button className="btn btn-gold" disabled={pending}>{pending ? "Sending…" : "Send message"}</button><Feedback s={s} /></div>
    </form>
  );
}
