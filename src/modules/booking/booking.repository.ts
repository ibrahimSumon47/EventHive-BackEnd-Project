import { pool } from "../../config/db";

export interface BookingRow {
    id: number;
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
    total_price: string;
    status: "confirmed" | "cancelled";
    created_at: Date;
    updated_at: Date;
}

interface UserBookingJoinRow {
    id: number;
    tickets_booked: number;
    total_price: string;
    status: "confirmed" | "cancelled";
    created_at: Date;
    event_id: number;
    event_title: string;
    event_date: Date;
    event_location: string;
}

const decreaseEventSeats = async (
    eventId: number,
    tickets: number
): Promise<void> => {
    await pool.query(
        `UPDATE events
     SET available_seats = available_seats - $1, updated_at = NOW()
     WHERE id = $2`,
        [tickets, eventId]
    );
};

const increaseEventSeats = async (
    eventId: number,
    tickets: number
): Promise<void> => {
    await pool.query(
        `UPDATE events
     SET available_seats = available_seats + $1, updated_at = NOW()
     WHERE id = $2`,
        [tickets, eventId]
    );
};

const createBooking = async (
    eventId: number,
    attendeeId: number,
    ticketsBooked: number,
    totalPrice: string
): Promise<BookingRow> => {
    const result = await pool.query<BookingRow>(
        `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
     VALUES ($1, $2, $3, $4, 'confirmed')
     RETURNING *`,
        [eventId, attendeeId, ticketsBooked, totalPrice]
    );
    return result.rows[0];
};

const findBookingsByUserId = async (userId: number) => {
    const result = await pool.query<UserBookingJoinRow>(
        `SELECT
       b.id,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at,
       e.id AS event_id,
       e.title AS event_title,
       e.date AS event_date,
       e.location AS event_location
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
        [userId]
    );

    return result.rows.map((row) => ({
        id: row.id,
        event: {
            id: row.event_id,
            title: row.event_title,
            date: row.event_date,
            location: row.event_location,
        },
        tickets_booked: row.tickets_booked,
        total_price: row.total_price,
        status: row.status,
        created_at: row.created_at,
    }));
};

const findBookingById = async (
    bookingId: number
): Promise<BookingRow | null> => {
    const result = await pool.query<BookingRow>(
        `SELECT * FROM bookings WHERE id = $1`,
        [bookingId]
    );
    return result.rows[0] || null;
};

const cancelBooking = async (bookingId: number): Promise<BookingRow> => {
    const result = await pool.query<BookingRow>(
        `UPDATE bookings
     SET status = 'cancelled', updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
        [bookingId]
    );
    return result.rows[0];
};

export const bookingRepository = {
    decreaseEventSeats,
    increaseEventSeats,
    createBooking,
    findBookingsByUserId,
    findBookingById,
    cancelBooking,
};