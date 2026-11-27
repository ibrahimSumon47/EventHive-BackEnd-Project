import { AppError } from "../../utils/AppError";
import { eventRepository } from "../event/event.repository";
import { bookingRepository } from "./booking.repository";
import { CreateBookingBody } from "./booking.validation";

const bookTickets = async (data: CreateBookingBody, userId: number) => {
    const event = await eventRepository.findEventById(data.event_id);
    if (!event) {
        throw new AppError(404, "Event not found");
    }

    if (event.organizer_id === userId) {
        throw new AppError(
            403,
            "Organizers cannot book tickets for their own events"
        );
    }

    if (new Date(event.date) <= new Date()) {
        throw new AppError(
            400,
            "Cannot book tickets for an event that has already passed"
        );
    }

    if (event.available_seats < data.tickets_booked) {
        throw new AppError(400, "Insufficient available seats for this event");
    }

    const totalPrice = (Number(event.price) * data.tickets_booked).toFixed(2);

    await bookingRepository.decreaseEventSeats(event.id, data.tickets_booked);

    return bookingRepository.createBooking(
        event.id,
        userId,
        data.tickets_booked,
        totalPrice
    );
};

const getUserBookings = async (userId: number) => {
    return bookingRepository.findBookingsByUserId(userId);
};

const cancelBooking = async (bookingId: number, userId: number) => {
    const booking = await bookingRepository.findBookingById(bookingId);
    if (!booking) {
        throw new AppError(404, "Booking not found");
    }

    if (booking.attendee_id !== userId) {
        throw new AppError(403, "Forbidden: you can only cancel your own bookings");
    }

    if (booking.status === "cancelled") {
        throw new AppError(409, "Booking is already cancelled");
    }

    const event = await eventRepository.findEventById(booking.event_id);
    if (event && new Date(event.date) <= new Date()) {
        throw new AppError(
            400,
            "Cannot cancel a booking after the event has started"
        );
    }

    const cancelledBooking = await bookingRepository.cancelBooking(bookingId);

    await bookingRepository.increaseEventSeats(
        booking.event_id,
        booking.tickets_booked
    );

    return cancelledBooking;
};

export const bookingService = {
    bookTickets,
    getUserBookings,
    cancelBooking,
};