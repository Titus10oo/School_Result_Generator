import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { isReviewerRole } from "@/lib/auth/roles";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import {
  publishResultAction,
  reviewResultAction
} from "@/app/dashboard/workflow-actions";
import { PublishedEditForm } from "@/components/workflow/published-edit-form";
import { ReviewerRemarkForm } from "@/components/workflow/reviewer-remark-form";

type NonAcademicFields = {
  punctuality?: number;
  neatness?: number;
  participation?: number;
};

function readNonAcademic(value: unknown): NonAcademicFields | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as NonAcademicFields;
}

type ReviewDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ReviewDetailPage({
  params
}: ReviewDetailPageProps) {
  const session = await auth();
  const { id } = await params;

  if (!session?.user) {
    redirect("/login");
  }

  if (!isReviewerRole(session.user.role)) {
    redirect("/dashboard");
  }

  const result = await prisma.result.findUnique({
    where: { id },
    include: {
      student: true,
      class: true,
      academicYear: true,
      term: true,
      createdBy: true,
      reviewedBy: true,
      publishedBy: true,
      scores: { include: { subject: true }, orderBy: { subject: { name: "asc" } } },
      versions: { orderBy: { createdAt: "desc" }, take: 10 },
      statusEvents: {
        include: { actor: true },
        orderBy: { createdAt: "desc" },
        take: 10
      }
    }
  });

  if (!result) {
    notFound();
  }

  if (
    session.user.role === "PROPRIETOR" &&
    session.user.schoolId &&
    result.class.schoolId !== session.user.schoolId
  ) {
    notFound();
  }

  const nonAcademic = readNonAcademic(result.nonAcademic);

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <header>
          <p className="text-sm font-semibold text-primary">{result.status}</p>
          <h1 className="mt-1 text-3xl font-bold">
            {result.student.firstName} {result.student.lastName}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {result.class.name} - {result.academicYear.name} -{" "}
            {result.term.name}
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-4">
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">Teacher</p>
            <p className="mt-1 font-medium">{result.createdBy.name}</p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">Reviewed by</p>
            <p className="mt-1 font-medium">{result.reviewedBy?.name ?? "-"}</p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">Published by</p>
            <p className="mt-1 font-medium">{result.publishedBy?.name ?? "-"}</p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">Old versions</p>
            <p className="mt-1 font-medium">{result.versions.length}</p>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-4">
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">Overall total</p>
            <p className="mt-1 font-medium tabular-nums">
              {result.overallTotal}
            </p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">Average</p>
            <p className="mt-1 font-medium tabular-nums">
              {result.average.toFixed(2)}%
            </p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">Class rank</p>
            <p className="mt-1 font-medium tabular-nums">
              {result.classRank ?? "-"}
            </p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">Final grade</p>
            <p className="mt-1 font-medium">{result.finalGrade ?? "-"}</p>
          </div>
        </section>

        <section className="overflow-x-auto rounded-lg border bg-card">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-[1fr_100px_100px_100px_100px_130px] bg-muted text-sm font-medium">
              <span className="border-r px-4 py-3">Subject</span>
              <span className="border-r px-4 py-3 text-right">1st test</span>
              <span className="border-r px-4 py-3 text-right">2nd test</span>
              <span className="border-r px-4 py-3 text-right">Exam</span>
              <span className="border-r px-4 py-3 text-right">Total</span>
              <span className="px-4 py-3">Grade</span>
            </div>
            <div className="divide-y">
              {result.scores.map((score) => (
                <div
                  className="grid grid-cols-[1fr_100px_100px_100px_100px_130px] text-sm"
                  key={score.id}
                >
                  <span className="border-r px-4 py-3 font-medium">
                    {score.subject.name}
                  </span>
                  <span className="border-r px-4 py-3 text-right tabular-nums">
                    {score.firstTest}
                  </span>
                  <span className="border-r px-4 py-3 text-right tabular-nums">
                    {score.secondTest}
                  </span>
                  <span className="border-r px-4 py-3 text-right tabular-nums">
                    {score.examScore}
                  </span>
                  <span className="border-r px-4 py-3 text-right font-medium tabular-nums">
                    {score.total}
                  </span>
                  <span className="px-4 py-3 font-medium">
                    {score.grade ?? "-"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">Attendance</p>
            <p className="mt-1 font-medium tabular-nums">
              {result.attendancePresent ?? "-"} / {result.attendanceTotal ?? "-"}
            </p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">Conduct</p>
            <p className="mt-1 font-medium">
              {result.conduct ? `${result.conduct} / 5` : "-"}
            </p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">General comments</p>
            <p className="mt-1 font-medium">{result.generalComment ?? "-"}</p>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">Punctuality</p>
            <p className="mt-1 font-medium">
              {nonAcademic?.punctuality ? `${nonAcademic.punctuality} / 5` : "-"}
            </p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">Neatness</p>
            <p className="mt-1 font-medium">
              {nonAcademic?.neatness ? `${nonAcademic.neatness} / 5` : "-"}
            </p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm text-muted-foreground">Participation</p>
            <p className="mt-1 font-medium">
              {nonAcademic?.participation
                ? `${nonAcademic.participation} / 5`
                : "-"}
            </p>
          </div>
        </section>

        <ReviewerRemarkForm
          resultId={result.id}
          teacherRemark={result.teacherRemark}
        />

        {result.status === "SUBMITTED" ? (
          <section className="rounded-lg border bg-card p-5">
            <h2 className="font-semibold">Review decision</h2>
            <form action={reviewResultAction} className="mt-4 space-y-4">
              <input name="resultId" type="hidden" value={result.id} />
              <textarea
                className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm"
                name="note"
                placeholder="Optional review note or rejection reason"
              />
              <div className="flex gap-3">
                <Button name="decision" type="submit" value="approve">
                  Approve review
                </Button>
                <Button name="decision" type="submit" value="reject" variant="destructive">
                  Reject
                </Button>
              </div>
            </form>
          </section>
        ) : null}

        {result.status === "REVIEWED" ? (
          <section className="rounded-lg border bg-card p-5">
            <h2 className="font-semibold">Publish result</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Publishing makes this result visible to the student login account.
            </p>
            <form action={publishResultAction} className="mt-4">
              <input name="resultId" type="hidden" value={result.id} />
              <Button type="submit">Publish result</Button>
            </form>
          </section>
        ) : null}

        {result.status === "PUBLISHED" ? (
          <section>
            <h2 className="mb-3 font-semibold">Edit published result</h2>
            <PublishedEditForm
              adminRemark={result.adminRemark}
              attendancePresent={result.attendancePresent}
              attendanceTotal={result.attendanceTotal}
              conduct={result.conduct}
              generalComment={result.generalComment}
              nonAcademic={nonAcademic}
              resultId={result.id}
              scores={result.scores}
              teacherRemark={result.teacherRemark}
            />
          </section>
        ) : null}

        <section className="rounded-lg border bg-card p-5">
          <h2 className="font-semibold">Status history</h2>
          <div className="mt-4 divide-y">
            {result.statusEvents.length ? (
              result.statusEvents.map((event) => (
                <div className="py-3 text-sm" key={event.id}>
                  <p className="font-medium">
                    {event.from ?? "NEW"} to {event.to}
                  </p>
                  <p className="text-muted-foreground">
                    {event.actor.name} - {event.createdAt.toLocaleString()}
                    {event.note ? ` - ${event.note}` : ""}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No status events recorded yet.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-lg border bg-card p-5">
          <h2 className="font-semibold">Version retention</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Published edits create old result versions. Each old version expires
            exactly 21 days after it is created.
          </p>
          <div className="mt-4 divide-y">
            {result.versions.length ? (
              result.versions.map((version) => (
                <div className="py-3 text-sm" key={version.id}>
                  Version saved {version.createdAt.toLocaleString()} and expires{" "}
                  {version.expiresAt.toLocaleString()}
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No old versions yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
