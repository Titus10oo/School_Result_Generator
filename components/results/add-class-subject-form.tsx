"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { addSubjectToClass, type AddClassSubjectState } from "@/app/dashboard/teacher/actions";
import { Button } from "@/components/ui/button";

type ClassOption = {
  id: string;
  name: string;
};

type AddClassSubjectFormProps = {
  classes?: ClassOption[];
  classId?: string;
  className?: string;
};

const initialState: AddClassSubjectState = {
  ok: false,
  message: ""
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} variant="secondary">
      {pending ? "Adding subject..." : "Add subject"}
    </Button>
  );
}

export function AddClassSubjectForm({
  classes = [],
  classId,
  className
}: AddClassSubjectFormProps) {
  const [state, formAction] = useActionState(addSubjectToClass, initialState);

  return (
    <form action={formAction} className="space-y-4 rounded-lg border bg-card p-5">
      <div>
        <h2 className="font-semibold">
          Add subject{className ? ` to ${className}` : " to class"}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Once added, the subject appears for every student in that class.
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

      <div className="grid gap-4 md:grid-cols-[1fr_1.5fr_auto] md:items-end">
        {classId ? (
          <input name="classId" type="hidden" value={classId} />
        ) : (
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="classId">
              Class
            </label>
            <select
              className="h-11 w-full rounded-md border bg-background px-3 text-sm"
              id="classId"
              name="classId"
              required
            >
              <option value="">Select class</option>
              {classes.map((schoolClass) => (
                <option key={schoolClass.id} value={schoolClass.id}>
                  {schoolClass.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="subjectName">
            Subject name
          </label>
          <input
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            id="subjectName"
            name="subjectName"
            placeholder="e.g. Social Studies"
            required
          />
        </div>

        <SubmitButton />
      </div>
    </form>
  );
}
