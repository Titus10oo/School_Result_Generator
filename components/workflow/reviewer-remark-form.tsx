"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import {
  saveReviewerRemark,
  type WorkflowState
} from "@/app/dashboard/workflow-actions";

type ReviewerRemarkFormProps = {
  resultId: string;
  teacherRemark: string | null;
};

const initialState: WorkflowState = {
  ok: false,
  message: ""
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" variant="secondary" disabled={pending}>
      {pending ? "Saving remarks..." : "Save remarks"}
    </Button>
  );
}

export function ReviewerRemarkForm({
  resultId,
  teacherRemark
}: ReviewerRemarkFormProps) {
  const [state, formAction] = useActionState(saveReviewerRemark, initialState);

  return (
    <form action={formAction} className="space-y-4 rounded-lg border bg-card p-5">
      <input name="resultId" type="hidden" value={resultId} />

      <div>
        <h2 className="font-semibold">Teacher remarks</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Admin, Proprietor, or Director can correct remarks before publication.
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

      <textarea
        className="min-h-28 w-full rounded-md border bg-background px-3 py-2 text-sm"
        defaultValue={teacherRemark ?? ""}
        name="teacherRemark"
      />

      <SubmitButton />
    </form>
  );
}
