"use client";

import { useActionState, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import {
  saveDraftResult,
  type SaveDraftState
} from "@/app/dashboard/teacher/actions";

type StudentOption = {
  id: string;
  firstName: string;
  lastName: string;
  admissionNumber: string;
  classId: string;
  class: {
    id: string;
    name: string;
  };
};

type TermOption = {
  id: string;
  name: string;
};

type AcademicYearOption = {
  id: string;
  name: string;
  terms: TermOption[];
};

type SubjectOption = {
  id: string;
  name: string;
};

type ClassSubjectOption = {
  classId: string;
  subjectId: string;
  subject: SubjectOption;
};

type DraftResultFormProps = {
  students: StudentOption[];
  academicYears: AcademicYearOption[];
  classSubjects: ClassSubjectOption[];
};

const initialState: SaveDraftState = {
  ok: false,
  message: ""
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving draft..." : "Save draft"}
    </Button>
  );
}

export function DraftResultForm({
  students,
  academicYears,
  classSubjects
}: DraftResultFormProps) {
  const [state, formAction] = useActionState(saveDraftResult, initialState);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const firstAcademicYear = academicYears[0];
  const selectedStudent = students.find(
    (student) => student.id === selectedStudentId
  );
  const subjects = useMemo(() => {
    if (!selectedStudent) {
      return [];
    }

    return classSubjects
      .filter((classSubject) => classSubject.classId === selectedStudent.classId)
      .map((classSubject) => classSubject.subject);
  }, [classSubjects, selectedStudent]);

  return (
    <form action={formAction} className="space-y-6 rounded-lg border bg-card p-5">
      {state.message ? (
        <div
          className={`rounded-md border px-3 py-2 text-sm ${
            state.ok
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          {state.message}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="studentId">
            Student
          </label>
          <select
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            id="studentId"
            name="studentId"
            onChange={(event) => setSelectedStudentId(event.target.value)}
            required
            value={selectedStudentId}
          >
            <option value="">Select student</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.firstName} {student.lastName} - {student.class.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="academicYearId">
            Academic year
          </label>
          <select
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            id="academicYearId"
            name="academicYearId"
            required
            defaultValue={firstAcademicYear?.id}
          >
            {academicYears.map((year) => (
              <option key={year.id} value={year.id}>
                {year.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="termId">
            Term
          </label>
          <select
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            id="termId"
            name="termId"
            required
          >
            {firstAcademicYear?.terms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <div className="min-w-[620px]">
          <div className="grid grid-cols-[1fr_120px_120px_120px] bg-muted text-sm font-medium">
            <span className="border-r px-4 py-3">Subject</span>
            <span className="border-r px-4 py-3 text-right">1st test / 10</span>
            <span className="border-r px-4 py-3 text-right">2nd test / 20</span>
            <span className="px-4 py-3 text-right">Exam / 70</span>
          </div>

          <div className="divide-y">
          {subjects.length ? subjects.map((subject) => (
            <div
              className="grid grid-cols-[1fr_120px_120px_120px]"
              key={subject.id}
            >
              <input name="subjectId" type="hidden" value={subject.id} />
              <div className="flex items-center border-r px-4 py-3 text-sm font-medium">
                {subject.name}
              </div>
              <input
                className="h-full min-h-12 border-0 border-r bg-background px-4 text-right text-sm outline-none focus:ring-2 focus:ring-ring"
                name="firstTest"
                type="number"
                min="0"
                max="10"
                defaultValue="0"
                required
              />
              <input
                className="h-full min-h-12 border-0 border-r bg-background px-4 text-right text-sm outline-none focus:ring-2 focus:ring-ring"
                name="secondTest"
                type="number"
                min="0"
                max="20"
                defaultValue="0"
                required
              />
              <input
                className="h-full min-h-12 border-0 bg-background px-4 text-right text-sm outline-none focus:ring-2 focus:ring-ring"
                name="examScore"
                type="number"
                min="0"
                max="70"
                defaultValue="0"
                required
              />
            </div>
          )) : (
            <div className="px-4 py-6 text-sm text-muted-foreground">
              Select a student to load the subjects assigned to that student&apos;s class.
            </div>
          )}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="teacherRemark">
          Teacher remarks
        </label>
        <textarea
          className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm"
          id="teacherRemark"
          name="teacherRemark"
          placeholder="Optional note for review"
        />
      </div>

      <div className="grid gap-4 rounded-lg border bg-background p-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="attendancePresent">
            Attendance present
          </label>
          <input
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            id="attendancePresent"
            min="0"
            name="attendancePresent"
            type="number"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="attendanceTotal">
            Attendance total
          </label>
          <input
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            id="attendanceTotal"
            min="0"
            name="attendanceTotal"
            type="number"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="conduct">
            Conduct / 5
          </label>
          <input
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            id="conduct"
            max="5"
            min="1"
            name="conduct"
            placeholder="1 to 5"
            type="number"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="punctuality">
            Punctuality / 5
          </label>
          <input
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            id="punctuality"
            max="5"
            min="1"
            name="punctuality"
            placeholder="1 to 5"
            type="number"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="neatness">
            Neatness / 5
          </label>
          <input
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            id="neatness"
            max="5"
            min="1"
            name="neatness"
            placeholder="1 to 5"
            type="number"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="participation">
            Participation / 5
          </label>
          <input
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            id="participation"
            max="5"
            min="1"
            name="participation"
            placeholder="1 to 5"
            type="number"
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="generalComment">
            General comments
          </label>
          <textarea
            className="min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm"
            id="generalComment"
            name="generalComment"
            placeholder="Optional general comment"
          />
        </div>
      </div>

      <SubmitButton />
    </form>
  );
}
