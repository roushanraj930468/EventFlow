
import { z } from "zod";

export const eventPageSchema = z.object({
  headline: z
    .string()
    .trim()
    .max(150, "Headline cannot exceed 150 characters")
    .optional()
    .default(""),

  subheadline: z
    .string()
    .trim()
    .max(250, "Subheadline cannot exceed 250 characters")
    .optional()
    .default(""),

  aboutText: z
    .string()
    .trim()
    .max(3000, "About section cannot exceed 3000 characters")
    .optional()
    .default(""),

  bannerImage: z
    .string()
    .trim()
    .max(2000, "Image URL is too long")
    .optional()
    .default("")
    .refine(
      (value) =>
        value === "" || /^https?:\/\/\S+$/i.test(value),
      "Please enter a valid HTTP or HTTPS image URL"
    ),

  primaryColor: z
    .string()
    .regex(
      /^#[0-9A-Fa-f]{6}$/,
      "Please select a valid hex color"
    )
    .default("#2563EB"),

  templateName: z
    .enum(["default", "modern", "minimal"])
    .default("default"),
});

export type EventPageInput = z.infer<typeof eventPageSchema>;
