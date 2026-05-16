"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  addStudentToClass,
  type AddStudentState
} from "@/app/dashboard/teacher/actions";
import { Button } from "@/components/ui/button";

type AddClassStudentFormProps = {
  classId: string;
  className: string;
};

const initialState: AddStudentState = {
  ok: false,
  message: ""
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} variant="secondary">
      {pending ? "Adding student..." : "Add student"}
    </Button>
  );
}

export function AddClassStudentForm({
  classId,
  className
}: AddClassStudentFormProps) {
  const [state, formAction] = useActionState(addStudentToClass, initialState);

  return (
    <form action={formAction} className="space-y-4 rounded-lg border bg-card p-5">
      <input name="classId" type="hidden" value={classId} />
      <div>
        <h2 className="font-semibold">Add student to {className}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The student will appear in this class result-entry list.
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

      <div className="grid gap-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="firstName">
            First name
          </label>
          <input
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            id="firstName"
            name="firstName"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="lastName">
            Last name
          </label>
          <input
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            id="lastName"
            name="lastName"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="admissionNumber">
            Admission number
          </label>
          <input
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            id="admissionNumber"
            name="admissionNumber"
            required
          />
        </div>
        <SubmitButton />
      </div>
    </form>
  );
}
