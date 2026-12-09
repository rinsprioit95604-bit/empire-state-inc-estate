import type { Metadata } from "next";
import { AuthShell } from "../AuthShell";
import { ResetForm } from "../AuthForms";

export const metadata: Metadata = { title: "Choose a New Password", robots: { index: false } };

export default function ResetPage() {
  return (
    <AuthShell title="Choose a new password" lead="You opened a secure reset link. Set your new password below.">
      <ResetForm />
    </AuthShell>
  );
}
