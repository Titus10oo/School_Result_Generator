import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function ProprietorDashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "PROPRIETOR") {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-semibold text-primary">PROPRIETOR</p>
        <h1 className="mt-1 text-3xl font-bold">Proprietor dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Review submitted results and publish approved school results.
        </p>
        <div className="mt-6">
          <Button asChild>
            <Link href="/dashboard/review">Open review queue</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
