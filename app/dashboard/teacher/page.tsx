import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  canActAsTeacher,
  classRestrictionWhere,
  getTeacherClassRestriction
} from "@/lib/auth/scope";
import { TeacherClassWorkspace } from "@/components/results/teacher-class-workspace";
import { Button } from "@/components/ui/button";
import { submitDraftResult } from "@/app/dashboard/workflow-actions";

export default async function TeacherDashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (!canActAsTeacher(session.user.role)) {
    redirect("/dashboard");
  }

  const restrictedClassId = await getTeacherClassRestriction(
    session.user.id,
    session.user.role
  );

  const [students, academicYears, classSubjects, classes, drafts] = await Promise.all([
    prisma.student.findMany({
      where: classRestrictionWhere(restrictedClassId),
      include: { class: true },
      orderBy: [{ class: { name: "asc" } }, { lastName: "asc" }]
    }),
    prisma.academicYear.findMany({
      include: { terms: { orderBy: { startsAt: "asc" } } },
      orderBy: { startsAt: "desc" }
    }),
    prisma.classSubject.findMany({
      where: classRestrictionWhere(restrictedClassId),
      include: {
        class: true,
        subject: true
      },
      orderBy: [{ class: { name: "asc" } }, { subject: { name: "asc" } }]
    }),
    prisma.schoolClass.findMany({
      where: restrictedClassId ? { id: restrictedClassId } : {},
      orderBy: { name: "asc" }
    }),
    prisma.result.findMany({
      where: {
        createdById: session.user.id,
        status: { in: ["DRAFT", "REJECTED", "SUBMITTED"] },
        ...(restrictedClassId ? { classId: restrictedClassId } : {})
      },
      include: {
        student: true,
        term: true,
        academicYear: true
      },
      orderBy: { updatedAt: "desc" },
      take: 5
    })
  ]);

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <header>
          <p className="text-sm font-semibold text-primary">
            {session.user.role === "ADMIN" ? "SUPER ADMIN AS TEACHER" : "TEACHER"}
          </p>
          <h1 className="mt-1 text-3xl font-bold">Draft result entry</h1>
          <p className="mt-2 max-w-3xl text-muted-foreground">
            Save student scores as drafts first. Drafts stay editable until they
            are submitted for review in the next phase.
          </p>
          {restrictedClassId ? (
            <p className="mt-2 text-sm font-medium text-primary">
              Your account is restricted to one assigned class.
            </p>
          ) : null}
        </header>

        <TeacherClassWorkspace
          classes={classes}
          students={students}
          academicYears={academicYears}
          classSubjects={classSubjects}
        />

        <section className="rounded-lg border bg-card p-5">
          <h2 className="font-semibold">Recent results</h2>
          <div className="mt-4 divide-y">
            {drafts.length ? (
              drafts.map((draft) => (
                <div
                  className="flex flex-col gap-3 py-3 text-sm md:flex-row md:items-center md:justify-between"
                  key={draft.id}
                >
                  <div>
                    <p className="font-medium">
                      {draft.student.firstName} {draft.student.lastName}
                    </p>
                    <p className="text-muted-foreground">
                      {draft.academicYear.name} - {draft.term.name} -{" "}
                      {draft.status}
                    </p>
                  </div>
                  {draft.status === "DRAFT" || draft.status === "REJECTED" ? (
                    <form action={submitDraftResult}>
                      <input name="resultId" type="hidden" value={draft.id} />
                      <Button type="submit" variant="secondary">
                        Submit for review
                      </Button>
                    </form>
                  ) : null}
                </div>
              ))
            ) : (
              <p className="py-3 text-sm text-muted-foreground">
                No draft results saved yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
