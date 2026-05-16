import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { TeacherClassWorkspace } from "@/components/results/teacher-class-workspace";
import { Button } from "@/components/ui/button";
import { submitDraftResult } from "@/app/dashboard/workflow-actions";

export default async function TeacherDashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "TEACHER") {
    redirect("/dashboard");
  }

  const [students, academicYears, classSubjects, classes, drafts] = await Promise.all([
    prisma.student.findMany({
      include: { class: true },
      orderBy: [{ class: { name: "asc" } }, { lastName: "asc" }]
    }),
    prisma.academicYear.findMany({
      include: { terms: { orderBy: { startsAt: "asc" } } },
      orderBy: { startsAt: "desc" }
    }),
    prisma.classSubject.findMany({
      include: {
        class: true,
        subject: true
      },
      orderBy: [{ class: { name: "asc" } }, { subject: { name: "asc" } }]
    }),
    prisma.schoolClass.findMany({ orderBy: { name: "asc" } }),
    prisma.result.findMany({
      where: {
        createdById: session.user.id,
        status: { in: ["DRAFT", "REJECTED", "SUBMITTED"] }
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
          <p className="text-sm font-semibold text-primary">TEACHER</p>
          <h1 className="mt-1 text-3xl font-bold">Draft result entry</h1>
          <p className="mt-2 max-w-3xl text-muted-foreground">
            Save student scores as drafts first. Drafts stay editable until they
            are submitted for review in the next phase.
          </p>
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
