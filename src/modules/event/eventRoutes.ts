import { Router } from "express";
import * as eventController from "./eventController.js";
import authMiddleware from "../../shared/middleware/authMiddleware.js";
import authorize from "../../shared/middleware/authorize.js";
import validate from "../../shared/middleware/validate.js";
import { createEventSchema, updateEventSchema } from "./eventValidators.js";

const eventRouter = Router();
export const adminEventRouter = Router();

/**
 * @openapi
 * /api/events:
 *   get:
 *     tags: [Events]
 *     summary: Get events
 *     description: Returns published and cancelled events ordered by date and start time. Upcoming events only (today onward) unless upcoming=false.
 *     parameters:
 *       - in: query
 *         name: upcoming
 *         schema: { type: boolean, default: true }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
 *       - in: query
 *         name: offset
 *         schema: { type: integer, minimum: 0, default: 0 }
 *     responses:
 *       200:
 *         description: Events fetched successfully
 *       400:
 *         description: Invalid query parameters
 */
eventRouter.get("/", eventController.getEvents);

/**
 * @openapi
 * /api/events/{id}:
 *   get:
 *     tags: [Events]
 *     summary: Get event details
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Event fetched successfully
 *       404:
 *         description: Event not found
 */
eventRouter.get("/:id", eventController.getEvent);

adminEventRouter.use(authMiddleware, authorize("ADMIN"));

/**
 * @openapi
 * /api/admin/events:
 *   get:
 *     tags: [Admin Events]
 *     summary: List all events including drafts (admin)
 *     description: Newest first. All events are returned unless upcoming=true.
 *     responses:
 *       200:
 *         description: Events fetched successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *   post:
 *     tags: [Admin Events]
 *     summary: Create an event (admin)
 *     responses:
 *       201:
 *         description: Event created successfully
 *       400:
 *         description: Validation error
 */
adminEventRouter.get("/", eventController.getAdminEvents);
adminEventRouter.post(
  "/",
  validate(createEventSchema),
  eventController.createEvent,
);

/**
 * @openapi
 * /api/admin/events/{id}:
 *   get:
 *     tags: [Admin Events]
 *     summary: Get any event by id (admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Event fetched successfully
 *       404:
 *         description: Event not found
 *   patch:
 *     tags: [Admin Events]
 *     summary: Update an event (admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Event updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Event not found
 *   delete:
 *     tags: [Admin Events]
 *     summary: Delete an event (admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Event deleted successfully
 *       404:
 *         description: Event not found
 */
adminEventRouter.get("/:id", eventController.getAdminEvent);
adminEventRouter.patch(
  "/:id",
  validate(updateEventSchema),
  eventController.updateEvent,
);
adminEventRouter.delete("/:id", eventController.deleteEvent);

export default eventRouter;