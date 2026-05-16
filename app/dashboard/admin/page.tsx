import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-semibold text-primary">ADMIN</p>
        <h1 className="mt-1 text-3xl font-bold">Admin dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Review submitted results, publish approved results, and edit published
          results with version history.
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
