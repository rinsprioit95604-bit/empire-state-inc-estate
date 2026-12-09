import type { Metadata } from "next";
import { AuthShell } from "../AuthShell";
import { RegisterForm } from "../AuthForms";

export const metadata: Metadata = { title: "Create an Account", alternates: { canonical: "/register" } };

export default function RegisterPage() {
  return (
    <AuthShell title="Create your account" lead="Use the same email as your estimate request and we'll link it to your account automatically.">
      <RegisterForm />
    </AuthShell>
  );
}
