import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ClassManagementForm } from "@/components/admin/class-management-form";
import { SchoolOnboardingForm } from "@/components/admin/school-onboarding-form";
import { TeacherRestrictionForm } from "@/components/admin/teacher-restriction-form";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [schools, classes, teachers] = await Promise.all([
    prisma.school.findMany({
      orderBy: { name: "asc" }
    }),
    prisma.schoolClass.findMany({
    include: {
      _count: {
        select: {
          students: true,
          subjects: true
        }
      }
    },
    orderBy: { name: "asc" }
    }),
    prisma.user.findMany({
      where: { role: "TEACHER" },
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
        <p className="text-sm font-semibold text-primary">SUPER ADMIN</p>
        <h1 className="mt-1 text-3xl font-bold">Platform admin dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Onboard schools, support proprietors, and operate with school-level
          proprietor and teacher permissions when needed.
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

        <SchoolOnboardingForm />
        <ClassManagementForm />
        <TeacherRestrictionForm classes={classes} teachers={teachers} />

        <section className="rounded-lg border bg-card p-5">
          <h2 className="font-semibold">Onboarded schools</h2>
          <div className="mt-4 divide-y">
            {schools.length ? (
              schools.map((school) => (
                <div
                  className="flex flex-col gap-1 py-3 text-sm md:flex-row md:items-center md:justify-between"
                  key={school.id}
                >
                  <span className="font-medium">{school.name}</span>
                  <span className="text-muted-foreground">
                    {school.address ?? "No address added yet"}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-3 text-sm text-muted-foreground">
                No schools onboarded yet.
              </p>
            )}
          </div>
        </section>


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
