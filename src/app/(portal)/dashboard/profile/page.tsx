import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { Card, PortalSkeleton, PortalTitle } from "@/components/portal/ui";
import { AddressForm, PasswordForm, PreferencesForm, ProfileForm } from "@/components/portal/Forms";
import { deleteAddress } from "../actions";

export default function ProfilePage() {
  return <Suspense fallback={<PortalSkeleton />}><Profile /></Suspense>;
}

async function Profile() {
  const { user, supabase } = await requireUser("/dashboard/profile");
  const [{ data: p }, { data: cp }, { data: addresses }] = await Promise.all([
    supabase.from("profiles").select("first_name, last_name, phone, email").eq("id", user.id).maybeSingle(),
    supabase.from("customer_profiles").select("preferred_contact_method, marketing_email_opt_in").eq("id", user.id).maybeSingle(),
    supabase.from("customer_addresses").select("id, label, street, city, state, zip, is_primary").order("created_at"),
  ]);
  const isOAuthOnly = user.app_metadata?.provider === "google" && !(user.identities ?? []).some((i) => i.provider === "email");

  return (
    <div>
      <PortalTitle title="Profile & settings" lead="Your contact details, property addresses and preferences." />
      <div className="mt-8 space-y-6">
        <Card>
          <h2 className="mb-5 font-semibold">Personal information</h2>
          <ProfileForm initial={{ first_name: p?.first_name ?? "", last_name: p?.last_name ?? "", phone: p?.phone ?? "", email: p?.email ?? user.email ?? "" }} />
        </Card>
        <Card>
          <h2 className="mb-5 font-semibold">Saved property addresses</h2>
          {addresses?.length ? (
            <ul className="mb-6 divide-y divide-line border-y border-line">
              {addresses.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-4 py-3">
                  <span>{a.label && <b className="mr-2">{a.label}</b>}{a.street}, {a.city}, {a.state} {a.zip}{a.is_primary && <span className="ml-2 text-xs text-gold-deep">Primary</span>}</span>
                  <form action={deleteAddress}><input type="hidden" name="id" value={a.id} /><button className="text-sm text-danger underline">Remove<span className="sr-only"> {a.street}</span></button></form>
                </li>
              ))}
            </ul>
          ) : <p className="mb-6 text-stone-dark">No saved addresses yet.</p>}
          <AddressForm />
        </Card>
        <Card>
          <h2 className="mb-5 font-semibold">Communication preferences</h2>
          <PreferencesForm initial={{ preferred_contact_method: cp?.preferred_contact_method ?? "any", marketing_email_opt_in: cp?.marketing_email_opt_in ?? false }} />
        </Card>
        {!isOAuthOnly && (
          <Card>
            <h2 className="mb-5 font-semibold">Password</h2>
            <PasswordForm />
          </Card>
        )}
      </div>
    </div>
  );
}
