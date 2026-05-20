import { renderToBuffer } from "@react-pdf/renderer";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { ReportCardDocument } from "@/components/pdf/report-card-document";
import { writeAuditLog } from "@/lib/audit";
import { getPublishedResultForStudentUser } from "@/lib/parent/access";

export const runtime = "nodejs";

type ReportCardRouteProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, { params }: ReportCardRouteProps) {
  const session = await auth();
  const { id } = await params;

  if (!session?.user || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await getPublishedResultForStudentUser(id, session.user.id);

  if (!result) {
    return NextResponse.json({ error: "Result not found" }, { status: 404 });
  }

  await writeAuditLog({
    actorId: session.user.id,
    action: "PDF_DOWNLOADED",
    entity: "Result",
    entityId: result.id,
    metadata: {
      studentId: result.student.id,
      academicYear: result.academicYear.name,
      term: result.term.name
    },
    ipAddress: _request.headers.get("x-forwarded-for"),
    userAgent: _request.headers.get("user-agent")
  });

  const pdf = await renderToBuffer(<ReportCardDocument result={result} />);
  const filename = `${result.student.admissionNumber}-${result.term.name}-report-card.pdf`
    .replace(/\s+/g, "-")
    .toLowerCase();

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`
    }
  });
}
