import { z } from "zod";

export const createBookingSchema = z.object({
    event_id: z
        .number()
        .int("Event ID must be an integer")
        .positive("Event ID must be greater than 0"),
    tickets_booked: z
        .number()
        .int("Tickets booked must be an integer")
        .positive("Must be at least 1"),
});

export type CreateBookingBody = z.infer<typeof createBookingSchema>;