import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { isReviewerRole } from "@/lib/auth/roles";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

export default async function ReviewQueuePage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (!isReviewerRole(session.user.role)) {
    redirect("/dashboard");
  }

  const results = await prisma.result.findMany({
    where: {
      status: { in: ["SUBMITTED", "REVIEWED", "PUBLISHED", "REJECTED"] },
      ...(session.user.role === "PROPRIETOR" && session.user.schoolId
        ? {
            class: {
              schoolId: session.user.schoolId
            }
          }
        : {})
    },
    include: {
      student: true,
      class: true,
      academicYear: true,
      term: true,
      createdBy: true
    },
    orderBy: { updatedAt: "desc" }
  });

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-6xl">
        <header>
          <p className="text-sm font-semibold text-primary">REVIEW</p>
          <h1 className="mt-1 text-3xl font-bold">Result review queue</h1>
          <p className="mt-2 max-w-3xl text-muted-foreground">
            Submitted results can be approved or rejected. Reviewed results can
            be published. Published results remain editable with old copies kept
            for 21 days.
          </p>
        </header>

        <section className="mt-8 overflow-hidden rounded-lg border bg-card">
          <div className="grid grid-cols-[1.2fr_1fr_1fr_120px_100px] gap-4 bg-muted px-4 py-3 text-sm font-medium">
            <span>Student</span>
            <span>Class</span>
            <span>Term</span>
            <span>Status</span>
            <span>Action</span>
          </div>
          <div className="divide-y">
            {results.length ? (
              results.map((result) => (
                <div
                  className="grid grid-cols-[1.2fr_1fr_1fr_120px_100px] items-center gap-4 px-4 py-3 text-sm"
                  key={result.id}
                >
                  <span className="font-medium">
                    {result.student.firstName} {result.student.lastName}
                  </span>
                  <span>{result.class.name}</span>
                  <span>
                    {result.academicYear.name} - {result.term.name}
                  </span>
                  <span>{result.status}</span>
                  <Button asChild variant="secondary">
                    <Link href={`/dashboard/review/${result.id}`}>Open</Link>
                  </Button>
                </div>
              ))
            ) : (
              <p className="px-4 py-6 text-sm text-muted-foreground">
                No submitted results yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
