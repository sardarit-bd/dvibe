import { Router } from "express";
import * as sunsetController from "./sunsetController.js";
import authMiddleware from "../../shared/middleware/authMiddleware.js";
import authorize from "../../shared/middleware/authorize.js";
import validate from "../../shared/middleware/validate.js";
import {
  createSunsetSpotSchema,
  updateSunsetSpotSchema,
} from "./sunsetValidators.js";

const sunsetRouter = Router();
export const adminSunsetRouter = Router();

/**
 * @openapi
 * /api/sunset-spots:
 *   get:
 *     tags: [Sunset Spots]
 *     summary: Get published sunset spots ordered by sortOrder
 *     responses:
 *       200:
 *         description: Sunset spots fetched successfully
 */
sunsetRouter.get("/", sunsetController.getSunsetSpots);

/**
 * @openapi
 * /api/sunset-spots/{id}:
 *   get:
 *     tags: [Sunset Spots]
 *     summary: Get a published sunset spot
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Sunset spot fetched successfully
 *       404:
 *         description: Sunset spot not found
 */
sunsetRouter.get("/:id", sunsetController.getSunsetSpot);

adminSunsetRouter.use(authMiddleware, authorize("ADMIN"));

/**
 * @openapi
 * /api/admin/sunset-spots:
 *   get:
 *     tags: [Admin Sunset Spots]
 *     summary: List all sunset spots including drafts (admin)
 *     responses:
 *       200:
 *         description: Sunset spots fetched successfully
 *   post:
 *     tags: [Admin Sunset Spots]
 *     summary: Create a sunset spot (admin)
 *     responses:
 *       201:
 *         description: Sunset spot created successfully
 *       400:
 *         description: Validation error
 */
adminSunsetRouter.get("/", sunsetController.getAdminSunsetSpots);
adminSunsetRouter.post(
  "/",
  validate(createSunsetSpotSchema),
  sunsetController.createSunsetSpot,
);

/**
 * @openapi
 * /api/admin/sunset-spots/{id}:
 *   get:
 *     tags: [Admin Sunset Spots]
 *     summary: Get any sunset spot by id (admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Sunset spot fetched successfully
 *       404:
 *         description: Sunset spot not found
 *   patch:
 *     tags: [Admin Sunset Spots]
 *     summary: Update a sunset spot (admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Sunset spot updated successfully
 *       404:
 *         description: Sunset spot not found
 *   delete:
 *     tags: [Admin Sunset Spots]
 *     summary: Delete a sunset spot (admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Sunset spot deleted successfully
 *       404:
 *         description: Sunset spot not found
 */
adminSunsetRouter.get("/:id", sunsetController.getAdminSunsetSpot);
adminSunsetRouter.patch(
  "/:id",
  validate(updateSunsetSpotSchema),
  sunsetController.updateSunsetSpot,
);
adminSunsetRouter.delete("/:id", sunsetController.deleteSunsetSpot);

export default sunsetRouter;