import { renderToBuffer } from "@react-pdf/renderer";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { StudentCredentialsDocument } from "@/components/pdf/student-credentials-document";
import { writeAuditLog } from "@/lib/audit";
import { canManageSchool } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await auth();

  if (!session?.user || !canManageSchool(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const students = await prisma.student.findMany({
    where:
      session.user.role === "PROPRIETOR" && session.user.schoolId
        ? {
            class: {
              schoolId: session.user.schoolId
            }
          }
        : {},
    include: {
      class: {
        include: {
          school: true
        }
      }
    },
    orderBy: [{ class: { name: "asc" } }, { lastName: "asc" }]
  });

  const schoolName =
    students[0]?.class.school?.name ??
    (session.user.role === "ADMIN" ? "All Onboarded Schools" : "School");

  await writeAuditLog({
    actorId: session.user.id,
    action: "STUDENT_CREDENTIALS_PDF_DOWNLOADED",
    entity: "Student",
    metadata: {
      count: students.length,
      schoolId: session.user.schoolId ?? null
    },
    ipAddress: request.headers.get("x-forwarded-for"),
    userAgent: request.headers.get("user-agent")
  });

  const pdf = await renderToBuffer(
    <StudentCredentialsDocument schoolName={schoolName} students={students} />
  );

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=\"student-login-slips.pdf\""
    }
  });
}
