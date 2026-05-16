"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import {
  savePublishedResultEdits,
  type WorkflowState
} from "@/app/dashboard/workflow-actions";

type Score = {
  subjectId: string;
  firstTest: number;
  secondTest: number;
  examScore: number;
  subject: {
    name: string;
  };
};

type PublishedEditFormProps = {
  resultId: string;
  teacherRemark: string | null;
  adminRemark: string | null;
  generalComment: string | null;
  attendancePresent: number | null;
  attendanceTotal: number | null;
  conduct: number | null;
  nonAcademic: {
    punctuality?: number;
    neatness?: number;
    participation?: number;
  } | null;
  scores: Score[];
};

const initialState: WorkflowState = {
  ok: false,
  message: ""
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving changes..." : "Save published edits"}
    </Button>
  );
}

export function PublishedEditForm({
  resultId,
  teacherRemark,
  adminRemark,
  generalComment,
  attendancePresent,
  attendanceTotal,
  conduct,
  nonAcademic,
  scores
}: PublishedEditFormProps) {
  const [state, formAction] = useActionState(
    savePublishedResultEdits,
    initialState
  );

  return (
    <form action={formAction} className="space-y-5 rounded-lg border bg-card p-5">
      <input name="resultId" type="hidden" value={resultId} />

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

      <div className="overflow-x-auto rounded-lg border">
        <div className="min-w-[620px]">
          <div className="grid grid-cols-[1fr_120px_120px_120px] bg-muted text-sm font-medium">
            <span className="border-r px-4 py-3">Subject</span>
            <span className="border-r px-4 py-3 text-right">1st test / 10</span>
            <span className="border-r px-4 py-3 text-right">2nd test / 20</span>
            <span className="px-4 py-3 text-right">Exam / 70</span>
          </div>
          <div className="divide-y">
          {scores.map((score) => (
            <div
              className="grid grid-cols-[1fr_120px_120px_120px]"
              key={score.subjectId}
            >
              <input name="subjectId" type="hidden" value={score.subjectId} />
              <div className="flex items-center border-r px-4 py-3 text-sm font-medium">
                {score.subject.name}
              </div>
              <input
                className="h-full min-h-12 border-0 border-r bg-background px-4 text-right text-sm outline-none focus:ring-2 focus:ring-ring"
                defaultValue={score.firstTest}
                max="10"
                min="0"
                name="firstTest"
                required
                type="number"
              />
              <input
                className="h-full min-h-12 border-0 border-r bg-background px-4 text-right text-sm outline-none focus:ring-2 focus:ring-ring"
                defaultValue={score.secondTest}
                max="20"
                min="0"
                name="secondTest"
                required
                type="number"
              />
              <input
                className="h-full min-h-12 border-0 bg-background px-4 text-right text-sm outline-none focus:ring-2 focus:ring-ring"
                defaultValue={score.examScore}
                max="70"
                min="0"
                name="examScore"
                required
                type="number"
              />
            </div>
          ))}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="teacherRemark">
          Teacher remarks
        </label>
        <textarea
          className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm"
          defaultValue={teacherRemark ?? ""}
          id="teacherRemark"
          name="teacherRemark"
        />
      </div>

      <div className="grid gap-4 rounded-lg border bg-background p-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="adminRemark">
            Admin or Principal remarks
          </label>
          <textarea
            className="min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm"
            defaultValue={adminRemark ?? ""}
            id="adminRemark"
            name="adminRemark"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="generalComment">
            General comments
          </label>
          <textarea
            className="min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm"
            defaultValue={generalComment ?? ""}
            id="generalComment"
            name="generalComment"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="attendancePresent">
            Attendance present
          </label>
          <input
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            defaultValue={attendancePresent ?? ""}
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
            defaultValue={attendanceTotal ?? ""}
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
            defaultValue={conduct ?? ""}
            id="conduct"
            max="5"
            min="1"
            name="conduct"
            type="number"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="punctuality">
            Punctuality / 5
          </label>
          <input
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            defaultValue={nonAcademic?.punctuality ?? ""}
            id="punctuality"
            max="5"
            min="1"
            name="punctuality"
            type="number"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="neatness">
            Neatness / 5
          </label>
          <input
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            defaultValue={nonAcademic?.neatness ?? ""}
            id="neatness"
            max="5"
            min="1"
            name="neatness"
            type="number"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="participation">
            Participation / 5
          </label>
          <input
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            defaultValue={nonAcademic?.participation ?? ""}
            id="participation"
            max="5"
            min="1"
            name="participation"
            type="number"
          />
        </div>
      </div>

      <SubmitButton />
    </form>
  );
}
