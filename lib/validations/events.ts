
import { z } from "zod";

export const createEventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Event name must contain at least 3 characters")
      .max(100, "Event name cannot exceed 100 characters"),

    description: z
      .string()
      .trim()
      .max(2000, "Description cannot exceed 2000 characters")
      .optional(),

    category: z
      .string()
      .trim()
      .max(80, "Category cannot exceed 80 characters")
      .optional(),

    eventDate: z
      .string()
      .min(1, "Please select an event date")
      .refine((value) => !Number.isNaN(Date.parse(value)), {
        message: "Please enter a valid event date",
      }),

    startTime: z.string().optional(),
    endTime: z.string().optional(),

    venue: z.string().trim().max(150).optional(),
    location: z.string().trim().max(200).optional(),

    isOnline: z.boolean(),
  })
  .refine(
    (data) => {
      if (data.startTime && data.endTime) {
        return data.endTime > data.startTime;
      }
      return true;
    },
    {
      message: "End time must be later than start time",
      path: ["endTime"],
    }
  )
  .refine(
    (data) => {
      if (!data.isOnline) {
        return Boolean(data.venue?.trim() && data.location?.trim());
      }
      return true;
    },
    {
      message: "Venue and location are required for offline events",
      path: ["venue"],
    }
  );

export type CreateEventInput = z.infer<typeof createEventSchema>;
