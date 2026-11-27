import { Request, Response } from "express";
import { parseId } from "../../utils/parseId";
import { sendResponse } from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

const bookTickets = async (req: Request, res: Response): Promise<void> => {
    const booking = await bookingService.bookTickets(req.body, req.user!.id);
    sendResponse(res, 201, "Tickets booked successfully", booking);
};

const getUserBookings = async (req: Request, res: Response): Promise<void> => {
    const bookings = await bookingService.getUserBookings(req.user!.id);
    sendResponse(res, 200, "Bookings retrieved successfully", bookings);
};

const cancelBooking = async (req: Request, res: Response): Promise<void> => {
    const bookingId = parseId(req.params.id, "booking ID");
    const booking = await bookingService.cancelBooking(bookingId, req.user!.id);
    sendResponse(res, 200, "Booking cancelled successfully", booking);
};

export const bookingController = {
    bookTickets,
    getUserBookings,
    cancelBooking,
};