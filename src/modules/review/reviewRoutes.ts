import { Router } from "express";
import rateLimit from "express-rate-limit";

import * as reviewController from "./reviewController.js";
import validate from "../../shared/middleware/validate.js";
import authMiddleware from "../../shared/middleware/authMiddleware.js";
import authorize from "../../shared/middleware/authorize.js";
import {
  createOrderReviewSchema,
  updateReviewStatusSchema,
} from "./reviewValidators.js";

const publicRouter = Router();
const partnerRouter = Router();
const orderReviewRouter = Router();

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
 */
publicRouter.get("/:id/reviews", reviewController.getPublicReviews);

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

/**
 * @openapi
 * /api/orders/{id}/review:
 *   get:
 *     tags: [Reviews]
 *     summary: Check whether an order can be reviewed
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Returns canReview and the existing review, if any
 *       404:
 *         description: Order not found
 *   post:
 *     tags: [Reviews]
 *     summary: Review a completed order
 *     description: One review per order, only after the order is COMPLETED. Starts as PENDING.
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
 *             required: [rating]
 *             properties:
 *               rating: { type: integer, minimum: 1, maximum: 5 }
 *               comment: { type: string, nullable: true }
 *     responses:
 *       201:
 *         description: Review submitted successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Order not found
 *       409:
 *         description: Order not completed or already reviewed
 *       429:
 *         description: Too many requests
 */
orderReviewRouter.get("/:id/review", reviewController.getOrderReview);
orderReviewRouter.post(
  "/:id/review",
  submitLimiter,
  validate(createOrderReviewSchema),
  reviewController.createOrderReview,
);

export { partnerRouter, orderReviewRouter };
export default publicRouter;