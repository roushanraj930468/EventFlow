
import { z } from "zod";

export const MAX_BANNER_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_BANNER_IMAGE_DATA_URL_LENGTH =
  Math.ceil(MAX_BANNER_IMAGE_BYTES / 3) * 4 +
  "data:image/webp;base64,".length;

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
    .max(
      MAX_BANNER_IMAGE_DATA_URL_LENGTH,
      "Banner image must be smaller than 5MB"
    )
    .optional()
    .default("")
    .refine(
      (value) =>
        value === "" ||
        (value.length <= 2000 && /^https?:\/\/\S+$/i.test(value)) ||
        /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(
          value
        ),
      "Please enter a valid image URL or upload a PNG, JPG, or WebP image"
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
