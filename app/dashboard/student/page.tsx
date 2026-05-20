import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

export default async function StudentDashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "STUDENT") {
    redirect("/dashboard");
  }

  const student = await prisma.student.findUnique({
    where: { userId: session.user.id },
    include: {
      class: true,
      results: {
        where: { status: "PUBLISHED" },
        include: {
          academicYear: true,
          term: true,
          class: true
        },
        orderBy: { publishedAt: "desc" }
      }
    }
  });

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold text-primary">STUDENT</p>
        <h1 className="mt-1 text-3xl font-bold">Student results dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Parents use the student&apos;s unique login details to view only that
          student&apos;s published results.
        </p>

        <div className="mt-8">
          {student ? (
            <section className="rounded-lg border bg-card p-5">
              <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="font-semibold">
                    {student.firstName} {student.lastName}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {student.admissionNumber} - {student.class.name}
                  </p>
                </div>
              </div>

              <div className="mt-4 divide-y">
                {student.results.length ? (
                  student.results.map((result) => (
                    <div
                      className="flex flex-col gap-3 py-3 text-sm md:flex-row md:items-center md:justify-between"
                      key={result.id}
                    >
                      <div>
                        <p className="font-medium">
                          {result.academicYear.name} - {result.term.name}
                        </p>
                        <p className="text-muted-foreground">
                          Average {result.average.toFixed(2)}% - Rank{" "}
                          {result.classRank ?? "-"} - {result.finalGrade ?? "-"}
                        </p>
                      </div>
                      <Button asChild>
                        <Link href={`/api/results/${result.id}/report-card`}>
                          Download PDF
                        </Link>
                      </Button>
                    </div>
                  ))
                ) : (
                  <p className="py-3 text-sm text-muted-foreground">
                    No published results available yet.
                  </p>
                )}
              </div>
            </section>
          ) : (
            <section className="rounded-lg border bg-card p-5">
              <p className="text-sm text-muted-foreground">
                This login account is not linked to a student record yet.
              </p>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
