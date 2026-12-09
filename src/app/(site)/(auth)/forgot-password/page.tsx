import type { Metadata } from "next";
import { AuthShell } from "../AuthShell";
import { ForgotForm } from "../AuthForms";

export const metadata: Metadata = { title: "Reset Your Password", robots: { index: false } };

export default function ForgotPage() {
  return (
    <AuthShell title="Reset your password" lead="Enter your account email and we'll send you a secure reset link.">
      <ForgotForm />
    </AuthShell>
  );
}
