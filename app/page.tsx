import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-6 py-16">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            School-owned result platform
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight text-foreground md:text-6xl">
            Manage school results securely from draft to publication.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
            Teachers, administrators, directors, proprietors, and parents use
            separate protected access. No public registration is enabled.
          </p>
          <div className="mt-8">
            <Button asChild>
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
