import { z } from "zod";

const isValidDate = (val: string): boolean => !Number.isNaN(Date.parse(val));

export const createEventSchema = z.object({
    title: z.string().trim().min(1, "Title is required"),
    description: z.string().trim().min(1, "Description is required"),
    category: z.string().trim().min(1, "Category is required"),
    date: z.string().trim().refine(isValidDate, "Valid date is required"),
    location: z.string().trim().min(1, "Location is required"),
    total_seats: z
        .number()
        .int("Total seats must be an integer")
        .positive("Total seats must be greater than 0"),
    price: z.number().min(0, "Price must be 0 or greater"),
});

export const updateEventSchema = z
    .object({
        title: z.string().trim().min(1, "Title cannot be empty").optional(),
        description: z
            .string()
            .trim()
            .min(1, "Description cannot be empty")
            .optional(),
        category: z.string().trim().min(1, "Category cannot be empty").optional(),
        date: z
            .string()
            .trim()
            .refine(isValidDate, "Valid date is required")
            .optional(),
        location: z.string().trim().min(1, "Location cannot be empty").optional(),
        total_seats: z
            .number()
            .int("Total seats must be an integer")
            .positive("Total seats must be greater than 0")
            .optional(),
        price: z.number().min(0, "Price must be 0 or greater").optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one updatable field is required",
    });

export type CreateEventBody = z.infer<typeof createEventSchema>;
export type UpdateEventBody = z.infer<typeof updateEventSchema>;