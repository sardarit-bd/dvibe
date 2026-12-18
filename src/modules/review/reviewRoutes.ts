import { Router } from "express";
import rateLimit from "express-rate-limit";

import * as reviewController from "./reviewController.js";
import validate from "../../shared/middleware/validate.js";
import authMiddleware from "../../shared/middleware/authMiddleware.js";
import authorize from "../../shared/middleware/authorize.js";
import {
  createReviewSchema,
  updateReviewStatusSchema,
} from "./reviewValidators.js";

const publicRouter = Router();
const partnerRouter = Router();

const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * @openapi
 * /api/restaurants/{id}/reviews:
 *   get:
 *     tags: [Reviews]
 *     summary: Get approved reviews and rating summary
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
 *     responses:
 *       200:
 *         description: Reviews fetched successfully
 *       400:
 *         description: Invalid query parameters
 *       404:
 *         description: Restaurant not found
 *   post:
 *     tags: [Reviews]
 *     summary: Submit a review
 *     description: >
 *       No account needed. Limited to 5 submissions per hour per IP.
 *       New reviews start as PENDING and show publicly once approved.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customerName, rating]
 *             properties:
 *               customerName: { type: string, example: Sam }
 *               rating: { type: integer, minimum: 1, maximum: 5, example: 5 }
 *               comment: { type: string, nullable: true }
 *     responses:
 *       201:
 *         description: Review submitted successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Restaurant not found
 *       429:
 *         description: Too many requests
 */
publicRouter.get("/:id/reviews", reviewController.getPublicReviews);
publicRouter.post(
  "/:id/reviews",
  submitLimiter,
  validate(createReviewSchema),
  reviewController.createReview,
);

partnerRouter.use(authMiddleware, authorize("RESTAURANT_OWNER", "ADMIN"));

/**
 * @openapi
 * /api/partner/reviews:
 *   get:
 *     tags: [Partner Reviews]
 *     summary: Get the partner's restaurant reviews
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, APPROVED, HIDDEN]
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
 *     responses:
 *       200:
 *         description: Reviews fetched successfully
 *       400:
 *         description: Invalid query parameters
 *       404:
 *         description: Restaurant not found
 */
partnerRouter.get("/", reviewController.getPartnerReviews);

/**
 * @openapi
 * /api/partner/reviews/{id}/status:
 *   patch:
 *     tags: [Partner Reviews]
 *     summary: Approve or hide a review
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [APPROVED, HIDDEN] }
 *     responses:
 *       200:
 *         description: Review status updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Review or restaurant not found
 */
partnerRouter.patch(
  "/:id/status",
  validate(updateReviewStatusSchema),
  reviewController.updateReviewStatus,
);

export { partnerRouter };
export default publicRouter;