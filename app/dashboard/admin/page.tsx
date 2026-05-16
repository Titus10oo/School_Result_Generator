import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ClassManagementForm } from "@/components/admin/class-management-form";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const classes = await prisma.schoolClass.findMany({
    include: {
      _count: {
        select: {
          students: true,
          subjects: true
        }
      }
    },
    orderBy: { name: "asc" }
  });

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-5xl space-y-8">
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

        <ClassManagementForm />

        <section className="rounded-lg border bg-card p-5">
          <h2 className="font-semibold">School classes</h2>
          <div className="mt-4 divide-y">
            {classes.length ? (
              classes.map((schoolClass) => (
                <div
                  className="flex flex-col gap-1 py-3 text-sm md:flex-row md:items-center md:justify-between"
                  key={schoolClass.id}
                >
                  <span className="font-medium">{schoolClass.name}</span>
                  <span className="text-muted-foreground">
                    {schoolClass._count.students} students -{" "}
                    {schoolClass._count.subjects} subjects
                  </span>
                </div>
              ))
            ) : (
              <p className="py-3 text-sm text-muted-foreground">
                No classes created yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
