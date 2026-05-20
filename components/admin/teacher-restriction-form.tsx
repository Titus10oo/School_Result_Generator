"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  restrictTeacherToClass,
  type TeacherRestrictionState
} from "@/app/dashboard/admin/actions";
import { Button } from "@/components/ui/button";

type TeacherOption = {
  id: string;
  name: string;
  email: string;
  teacherClassId: string | null;
};

type ClassOption = {
  id: string;
  name: string;
};

type TeacherRestrictionFormProps = {
  teachers: TeacherOption[];
  classes: ClassOption[];
};

const initialState: TeacherRestrictionState = {
  ok: false,
  message: ""
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} variant="secondary">
      {pending ? "Saving..." : "Restrict to class"}
    </Button>
  );
}

export function TeacherRestrictionForm({
  teachers,
  classes
}: TeacherRestrictionFormProps) {
  const [state, formAction] = useActionState(
    restrictTeacherToClass,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4 rounded-lg border bg-card p-5">
      <div>
        <h2 className="font-semibold">Teacher class restriction</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Proprietor can restrict a teacher so they only see students and results
          from one class.
        </p>
      </div>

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

      <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <label className="space-y-2 text-sm font-medium">
          <span>Teacher</span>
          <select
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            name="teacherId"
            required
          >
            <option value="">Select teacher</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name} - {teacher.email}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2 text-sm font-medium">
          <span>Class access</span>
          <select
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            name="classId"
            required
          >
            <option value="none">No restriction</option>
            {classes.map((schoolClass) => (
              <option key={schoolClass.id} value={schoolClass.id}>
                {schoolClass.name}
              </option>
            ))}
          </select>
        </label>
        <SubmitButton />
      </div>

      <div className="divide-y rounded-md border">
        {teachers.length ? (
          teachers.map((teacher) => {
            const assignedClass = classes.find(
              (schoolClass) => schoolClass.id === teacher.teacherClassId
            );

            return (
              <div
                className="flex flex-col gap-1 p-3 text-sm md:flex-row md:items-center md:justify-between"
                key={teacher.id}
              >
                <span className="font-medium">{teacher.name}</span>
                <span className="text-muted-foreground">
                  {assignedClass
                    ? `Restricted to ${assignedClass.name}`
                    : "No class restriction"}
                </span>
              </div>
            );
          })
        ) : (
          <p className="p-3 text-sm text-muted-foreground">
            No teacher accounts found yet.
          </p>
        )}
      </div>
    </form>
  );
}
