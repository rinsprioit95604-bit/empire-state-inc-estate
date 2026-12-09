import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main className="blueprint-grid band-dark flex min-h-screen items-center text-fg">
      <div className="container-x py-20">
        <Link href="/" aria-label="Empire State Inc. home"><Logo /></Link>
        <h1 className="t-h1 mt-14 max-w-xl">This page isn&apos;t on the plans.</h1>
        <p className="t-lead mt-5 max-w-lg text-fg/75">The page you&apos;re looking for may have moved. Try one of these instead.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-gold">Go to homepage</Link>
          <Link href="/services" className="btn btn-outline-light">Browse services</Link>
          <Link href="/contact" className="btn btn-outline-light">Contact us</Link>
        </div>
      </div>
    </main>
  );
}
