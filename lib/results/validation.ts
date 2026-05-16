import { z } from "zod";

export const resultScoreSchema = z.object({
  subjectId: z.string().cuid(),
  firstTest: z.coerce
    .number()
    .int()
    .min(0, "First test score cannot be below 0")
    .max(10, "First test score cannot be above 10"),
  secondTest: z.coerce
    .number()
    .int()
    .min(0, "Second test score cannot be below 0")
    .max(20, "Second test score cannot be above 20"),
  examScore: z.coerce
    .number()
    .int()
    .min(0, "Exam score cannot be below 0")
    .max(70, "Exam score cannot be above 70")
});

const attendanceRule = (data: {
  attendancePresent?: number;
  attendanceTotal?: number;
}) =>
  data.attendancePresent === undefined ||
  data.attendanceTotal === undefined ||
  data.attendancePresent <= data.attendanceTotal;

const optionalScale = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().int().min(1).max(5).optional()
);

export const draftResultBaseSchema = z.object({
  studentId: z.string().cuid("Select a student"),
  academicYearId: z.string().cuid("Select an academic year"),
  termId: z.string().cuid("Select a term"),
  teacherRemark: z.string().max(500).optional(),
  adminRemark: z.string().max(500).optional(),
  generalComment: z.string().max(500).optional(),
  attendancePresent: z.coerce.number().int().min(0).optional(),
  attendanceTotal: z.coerce.number().int().min(0).optional(),
  conduct: optionalScale,
  nonAcademic: z
    .object({
      punctuality: optionalScale,
      neatness: optionalScale,
      participation: optionalScale
    })
    .optional(),
  scores: z.array(resultScoreSchema).min(1, "Enter at least one subject score")
});

export const draftResultSchema = draftResultBaseSchema.refine(attendanceRule,
  {
    message: "Attendance present cannot be greater than attendance total",
    path: ["attendancePresent"]
  }
);

export const publishedResultEditSchema = draftResultBaseSchema
  .omit({ studentId: true, academicYearId: true, termId: true })
  .refine(attendanceRule, {
    message: "Attendance present cannot be greater than attendance total",
    path: ["attendancePresent"]
  });

export type DraftResultInput = z.infer<typeof draftResultSchema>;
