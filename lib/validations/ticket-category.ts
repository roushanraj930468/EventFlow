
import { z } from "zod";

export const ticketCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ticket name must contain at least 2 characters")
    .max(80, "Ticket name cannot exceed 80 characters"),

  description: z
    .string()
    .trim()
    .max(300, "Description cannot exceed 300 characters")
    .optional()
    .default(""),

  price: z.coerce
    .number()
    .min(0, "Ticket price cannot be negative")
    .max(99999999, "Ticket price is too high"),

  capacity: z.coerce
    .number()
    .int("Capacity must be a whole number")
    .min(1, "Capacity must be at least 1")
    .max(1000000, "Capacity is too high"),
});

export type TicketCategoryInput = z.infer<
  typeof ticketCategorySchema
>;
