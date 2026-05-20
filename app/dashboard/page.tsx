import type { Role } from "@prisma/client";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { logoutAction } from "./actions";

const roleDescriptions: Record<Role, string> = {
  TEACHER: "Create and submit draft student results for review.",
  ADMIN: "Onboard schools and operate as platform Super Admin.",
  PROPRIETOR: "Manage school classes, teachers, reviews, and publication.",
  DIRECTOR: "Legacy role now merged into Proprietor permissions.",
  STUDENT: "View and download only your own published results.",
  PARENT: "Legacy role replaced by student login credentials."
};

const roleDashboardHref: Record<Role, string> = {
  TEACHER: "/dashboard/teacher",
  ADMIN: "/dashboard/admin",
  PROPRIETOR: "/dashboard/proprietor",
  DIRECTOR: "/dashboard/proprietor",
  STUDENT: "/dashboard/student",
  PARENT: "/dashboard/student"
};

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-col gap-4 border-b pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">
              {session.user.role}
            </p>
            <h1 className="mt-1 text-3xl font-bold">
              Welcome, {session.user.name}
            </h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              {roleDescriptions[session.user.role]}
            </p>
          </div>

          <form action={logoutAction}>
            <Button type="submit" variant="secondary">
              Sign out
            </Button>
          </form>
        </header>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border bg-card p-5">
            <h2 className="font-semibold">Authentication</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              This dashboard is protected by Auth.js credentials login.
            </p>
          </div>
          <div className="rounded-lg border bg-card p-5">
            <h2 className="font-semibold">Role Access</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Server middleware checks the signed-in user role before allowing
              protected access.
            </p>
          </div>
          <div className="rounded-lg border bg-card p-5">
            <h2 className="font-semibold">Next Phase</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Current phase is aligning roles for multi-school operations.
            </p>
          </div>
        </section>

        <section className="mt-6 rounded-lg border bg-card p-5">
          <h2 className="font-semibold">Your workspace</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Open the page designed for your school role.
          </p>
          <div className="mt-4">
            <Button asChild>
              <Link href={roleDashboardHref[session.user.role]}>
                Open role dashboard
              </Link>
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
