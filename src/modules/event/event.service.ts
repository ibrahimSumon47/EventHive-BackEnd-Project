import { AuthUser } from "../../types/express";
import { AppError } from "../../utils/AppError";
import { eventRepository } from "./event.repository";
import { CreateEventBody, UpdateEventBody } from "./event.validation";

const createEvent = async (data: CreateEventBody, organizerId: number) => {
    return eventRepository.createEvent(data, organizerId);
};

const getAllEvents = async (search?: string) => {
    return eventRepository.findAllEvents(search);
};

const getEventById = async (eventId: number) => {
    const event = await eventRepository.findEventById(eventId);
    if (!event) {
        throw new AppError(404, "Event not found");
    }

    const organizer = await eventRepository.findOrganizerById(event.organizer_id);

    return {
        id: event.id,
        title: event.title,
        description: event.description,
        category: event.category,
        date: event.date,
        location: event.location,
        total_seats: event.total_seats,
        available_seats: event.available_seats,
        price: event.price,
        organizer_id: event.organizer_id,
        organizer,
        created_at: event.created_at,
        updated_at: event.updated_at,
    };
};

const updateEvent = async (
    eventId: number,
    data: UpdateEventBody,
    user: AuthUser
) => {
    const existingEvent = await eventRepository.findEventById(eventId);
    if (!existingEvent) {
        throw new AppError(404, "Event not found");
    }

    if (user.role !== "organizer" || existingEvent.organizer_id !== user.id) {
        throw new AppError(
            403,
            "Forbidden: only the organizer who created this event can update it"
        );
    }

    const updateData: UpdateEventBody & { available_seats?: number } = {
        ...data,
    };

    if (data.total_seats !== undefined) {
        const soldTickets = await eventRepository.getConfirmedTicketsSold(eventId);
        const newAvailableSeats = data.total_seats - soldTickets;

        if (newAvailableSeats < 0) {
            throw new AppError(
                400,
                "Total seats cannot be lower than tickets already sold"
            );
        }

        updateData.available_seats = newAvailableSeats;
    }

    return eventRepository.updateEvent(eventId, updateData);
};

const deleteEvent = async (eventId: number, user: AuthUser) => {
    const existingEvent = await eventRepository.findEventById(eventId);
    if (!existingEvent) {
        throw new AppError(404, "Event not found");
    }

    if (user.role !== "organizer" || existingEvent.organizer_id !== user.id) {
        throw new AppError(
            403,
            "Forbidden: only the organizer who created this event can delete it"
        );
    }

    const confirmedCount = await eventRepository.countConfirmedBookings(eventId);
    if (confirmedCount > 0) {
        throw new AppError(400, "Cannot delete event with confirmed bookings");
    }

    await eventRepository.deleteEvent(eventId);
};

export const eventService = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent,
};