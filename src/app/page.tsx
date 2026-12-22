import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[var(--sidebar)] text-[var(--sidebar-foreground)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(15,118,110,0.35),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(30,58,95,0.55),transparent_40%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
        <p className="text-sm uppercase tracking-[0.2em] text-teal-200/80">Pakistan Textile Manufacturing</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">Textile ERP</h1>
        <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
          Reliable books, trustworthy stock, factory traceability, and one-click reports for mill owners
          and accounts teams.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10">
            <Link href="/signup">Create account</Link>
          </Button>
        </div>
        <p className="mt-8 text-sm text-slate-400">
          Demo login: <span className="font-mono text-slate-200">owner@demo.local</span> /{" "}
          <span className="font-mono text-slate-200">demo1234</span>
        </p>
      </div>
    </main>
  );
}
