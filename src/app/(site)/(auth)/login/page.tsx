import type { Metadata } from "next";
import { AuthShell } from "../AuthShell";
import { LoginForm } from "../AuthForms";

export const metadata: Metadata = { title: "Customer Login", alternates: { canonical: "/login" } };

export default function LoginPage() {
  return (
    <AuthShell title="Sign in" lead="Customers, staff and administrators sign in here.">
      <LoginForm />
    </AuthShell>
  );
}
