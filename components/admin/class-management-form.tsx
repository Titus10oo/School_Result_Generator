"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  createSchoolClass,
  type AdminClassState
} from "@/app/dashboard/admin/actions";
import { Button } from "@/components/ui/button";

const initialState: AdminClassState = {
  ok: false,
  message: ""
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Creating class..." : "Create class"}
    </Button>
  );
}

export function ClassManagementForm() {
  const [state, formAction] = useActionState(createSchoolClass, initialState);

  return (
    <form action={formAction} className="space-y-4 rounded-lg border bg-card p-5">
      <div>
        <h2 className="font-semibold">Create school class</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Proprietor creates the official class list teachers will use.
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

      <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="name">
            Class name
          </label>
          <input
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            id="name"
            name="name"
            placeholder="e.g. Primary 6"
            required
          />
        </div>
        <SubmitButton />
      </div>
    </form>
  );
}
