"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  createSchool,
  type AdminSchoolState
} from "@/app/dashboard/admin/actions";
import { Button } from "@/components/ui/button";

const initialState: AdminSchoolState = {
  ok: false,
  message: ""
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Onboarding..." : "Onboard school"}
    </Button>
  );
}

export function SchoolOnboardingForm() {
  const [state, formAction] = useActionState(createSchool, initialState);

  return (
    <form action={formAction} className="space-y-4 rounded-lg border bg-card p-5">
      <div>
        <h2 className="font-semibold">Onboard school</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Super Admin creates the school record before assigning users and assets.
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

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm font-medium">
          <span>School name</span>
          <input
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            name="name"
            placeholder="Ango Crystal Academy"
            required
          />
        </label>
        <label className="space-y-2 text-sm font-medium">
          <span>School email</span>
          <input
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            name="email"
            placeholder="school@example.com"
            type="email"
          />
        </label>
        <label className="space-y-2 text-sm font-medium">
          <span>Phone</span>
          <input
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            name="phone"
            placeholder="+234..."
          />
        </label>
        <label className="space-y-2 text-sm font-medium">
          <span>Address</span>
          <input
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            name="address"
            placeholder="School address"
          />
        </label>
      </div>

      <SubmitButton />
    </form>
  );
}
