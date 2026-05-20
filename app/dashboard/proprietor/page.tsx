import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ClassManagementForm } from "@/components/admin/class-management-form";
import { TeacherRestrictionForm } from "@/components/admin/teacher-restriction-form";
import { prisma } from "@/lib/prisma";

export default async function ProprietorDashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "PROPRIETOR") {
    redirect("/dashboard");
  }

  const schoolFilter = session.user.schoolId
    ? { schoolId: session.user.schoolId }
    : {};

  const [classes, teachers] = await Promise.all([
    prisma.schoolClass.findMany({
      where: schoolFilter,
      orderBy: { name: "asc" }
    }),
    prisma.user.findMany({
      where: {
        role: "TEACHER",
        ...(session.user.schoolId ? { schoolId: session.user.schoolId } : {})
      },
      select: {
        id: true,
        name: true,
        email: true,
        teacherClassId: true
      },
      orderBy: { name: "asc" }
    })
  ]);

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <p className="text-sm font-semibold text-primary">PROPRIETOR</p>
        <h1 className="mt-1 text-3xl font-bold">Proprietor dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Manage classes, restrict teacher access, review submitted results, and
          publish approved school results.
        </p>
        <div className="mt-6">
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/dashboard/review">Open review queue</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/api/students/credentials">Download student slips</Link>
            </Button>
          </div>
        </div>

        <ClassManagementForm />
        <TeacherRestrictionForm classes={classes} teachers={teachers} />
      </div>
    </main>
  );
}
