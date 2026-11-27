import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validateRequest } from "../../middleware/validate.middleware";
import { eventController } from "./event.controller";
import { createEventSchema, updateEventSchema } from "./event.validation";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize("organizer"),
    validateRequest(createEventSchema),
    eventController.createEvent
);

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);

router.patch(
    "/:id",
    authenticate,
    validateRequest(updateEventSchema),
    eventController.updateEvent
);

router.delete("/:id", authenticate, eventController.deleteEvent);

export const eventRoutes = router;