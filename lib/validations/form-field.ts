
import { z } from "zod";

export const formFieldSchema = z.object({
  label: z
    .string()
    .trim()
    .min(2, "Field label must contain at least 2 characters")
    .max(100, "Field label cannot exceed 100 characters"),

  fieldType: z.enum([
    "TEXT",
    "EMAIL",
    "NUMBER",
    "DROPDOWN",
    "TEXTAREA",
    "CHECKBOX",
  ]),

  isRequired: z.boolean().default(false),

  options: z
    .array(z.string().trim().min(1).max(100))
    .max(20)
    .optional()
    .default([]),
}).superRefine((data, ctx) => {
  if (data.fieldType === "DROPDOWN" && data.options.length < 2) {
    ctx.addIssue({
      code: "custom",
      path: ["options"],
      message: "Dropdown fields need at least two options.",
    });
  }

  if (data.fieldType !== "DROPDOWN" && data.options.length > 0) {
    ctx.addIssue({
      code: "custom",
      path: ["options"],
      message: "Options are only supported for dropdown fields.",
    });
  }
});

export type FormFieldInput = z.infer<typeof formFieldSchema>;
