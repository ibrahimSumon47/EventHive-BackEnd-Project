import { pool } from "../../config/db";
import { CreateEventBody, UpdateEventBody } from "./event.validation";

export interface EventRow {
    id: number;
    title: string;
    description: string;
    category: string;
    date: Date;
    location: string;
    total_seats: number;
    available_seats: number;
    price: string;
    organizer_id: number;
    created_at: Date;
    updated_at: Date;
}

export interface OrganizerInfo {
    id: number;
    name: string;
    email: string;
}

const createEvent = async (
    data: CreateEventBody,
    organizerId: number
): Promise<EventRow> => {
    const result = await pool.query<EventRow>(
        `INSERT INTO events (
       title, description, category, date, location,
       total_seats, available_seats, price, organizer_id
     )
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
        [
            data.title,
            data.description,
            data.category,
            data.date,
            data.location,
            data.total_seats,
            data.price.toFixed(2),
            organizerId,
        ]
    );
    return result.rows[0];
};

const findAllEvents = async (search?: string): Promise<EventRow[]> => {
    if (search && search.trim() !== "") {
        const keyword = `%${search.trim()}%`;
        const result = await pool.query<EventRow>(
            `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
            [keyword]
        );
        return result.rows;
    }

    const result = await pool.query<EventRow>(
        `SELECT * FROM events ORDER BY created_at DESC`
    );
    return result.rows;
};

const findEventById = async (eventId: number): Promise<EventRow | null> => {
    const result = await pool.query<EventRow>(
        `SELECT * FROM events WHERE id = $1`,
        [eventId]
    );
    return result.rows[0] || null;
};

const findOrganizerById = async (
    organizerId: number
): Promise<OrganizerInfo | null> => {
    const result = await pool.query<OrganizerInfo>(
        `SELECT id, name, email FROM users WHERE id = $1`,
        [organizerId]
    );
    return result.rows[0] || null;
};

const getConfirmedTicketsSold = async (eventId: number): Promise<number> => {
    const result = await pool.query<{ total: string }>(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS total
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
        [eventId]
    );
    return Number(result.rows[0].total);
};

const countConfirmedBookings = async (eventId: number): Promise<number> => {
    const result = await pool.query<{ count: string }>(
        `SELECT COUNT(*) AS count
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
        [eventId]
    );
    return Number(result.rows[0].count);
};

const updateEvent = async (
    eventId: number,
    data: UpdateEventBody & { available_seats?: number }
): Promise<EventRow> => {
    const fields: string[] = [];
    const values: unknown[] = [];
    let index = 1;

    if (data.title !== undefined) {
        fields.push(`title = $${index++}`);
        values.push(data.title);
    }
    if (data.description !== undefined) {
        fields.push(`description = $${index++}`);
        values.push(data.description);
    }
    if (data.category !== undefined) {
        fields.push(`category = $${index++}`);
        values.push(data.category);
    }
    if (data.date !== undefined) {
        fields.push(`date = $${index++}`);
        values.push(data.date);
    }
    if (data.location !== undefined) {
        fields.push(`location = $${index++}`);
        values.push(data.location);
    }
    if (data.total_seats !== undefined) {
        fields.push(`total_seats = $${index++}`);
        values.push(data.total_seats);
    }
    if (data.available_seats !== undefined) {
        fields.push(`available_seats = $${index++}`);
        values.push(data.available_seats);
    }
    if (data.price !== undefined) {
        fields.push(`price = $${index++}`);
        values.push(data.price.toFixed(2));
    }

    fields.push(`updated_at = NOW()`);
    values.push(eventId);

    const result = await pool.query<EventRow>(
        `UPDATE events
     SET ${fields.join(", ")}
     WHERE id = $${index}
     RETURNING *`,
        values
    );

    return result.rows[0];
};

const deleteEvent = async (eventId: number): Promise<void> => {
    await pool.query(`DELETE FROM events WHERE id = $1`, [eventId]);
};

export const eventRepository = {
    createEvent,
    findAllEvents,
    findEventById,
    findOrganizerById,
    getConfirmedTicketsSold,
    countConfirmedBookings,
    updateEvent,
    deleteEvent,
};