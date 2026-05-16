"use client";

import { useMemo, useState } from "react";
import { AddClassStudentForm } from "@/components/results/add-class-student-form";
import { AddClassSubjectForm } from "@/components/results/add-class-subject-form";
import { DraftResultForm } from "@/components/results/draft-result-form";

type ClassOption = {
  id: string;
  name: string;
};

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

type AcademicYearOption = {
  id: string;
  name: string;
  terms: {
    id: string;
    name: string;
  }[];
};

type ClassSubjectOption = {
  classId: string;
  subjectId: string;
  subject: {
    id: string;
    name: string;
  };
};

type TeacherClassWorkspaceProps = {
  classes: ClassOption[];
  students: StudentOption[];
  academicYears: AcademicYearOption[];
  classSubjects: ClassSubjectOption[];
};

export function TeacherClassWorkspace({
  classes,
  students,
  academicYears,
  classSubjects
}: TeacherClassWorkspaceProps) {
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id ?? "");
  const selectedClass = classes.find(
    (schoolClass) => schoolClass.id === selectedClassId
  );
  const classStudents = useMemo(
    () => students.filter((student) => student.classId === selectedClassId),
    [students, selectedClassId]
  );
  const selectedClassSubjects = useMemo(
    () =>
      classSubjects.filter(
        (classSubject) => classSubject.classId === selectedClassId
      ),
    [classSubjects, selectedClassId]
  );

  return (
    <div className="space-y-8">
      <section className="rounded-lg border bg-card p-5">
        <label className="text-sm font-medium" htmlFor="teacherClassId">
          Teacher class workspace
        </label>
        <select
          className="mt-2 h-11 w-full rounded-md border bg-background px-3 text-sm md:max-w-sm"
          id="teacherClassId"
          onChange={(event) => setSelectedClassId(event.target.value)}
          value={selectedClassId}
        >
          {classes.map((schoolClass) => (
            <option key={schoolClass.id} value={schoolClass.id}>
              {schoolClass.name}
            </option>
          ))}
        </select>
      </section>

      {selectedClass ? (
        <>
          <AddClassSubjectForm
            classId={selectedClass.id}
            className={selectedClass.name}
          />

          <AddClassStudentForm
            classId={selectedClass.id}
            className={selectedClass.name}
          />

          <DraftResultForm
            academicYears={academicYears}
            classSubjects={selectedClassSubjects}
            students={classStudents}
          />
        </>
      ) : (
        <section className="rounded-lg border bg-card p-5">
          <p className="text-sm text-muted-foreground">
            Admin must create a class before teachers can add students,
            subjects, or results.
          </p>
        </section>
      )}
    </div>
  );
}
