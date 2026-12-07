import { Router } from "express";
import * as statsController from "./statsController.js";
import authMiddleware from "../../shared/middleware/authMiddleware.js";
import authorize from "../../shared/middleware/authorize.js";

const router = Router();

router.use(authMiddleware, authorize("ADMIN"));

/**
 * @openapi
 * /api/admin/stats:
 *   get:
 *     tags: [Admin Stats]
 *     summary: Get dashboard statistics (admin)
 *     description: Returns user, restaurant, driver, sunset spot and event counts, plus the events happening today (Cape Verde time).
 *     responses:
 *       200:
 *         description: Stats fetched successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get("/", statsController.getAdminStats);

export default router;