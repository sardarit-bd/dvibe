import { Router } from "express";
import * as userController from "./userController.js";
import authMiddleware from "../../shared/middleware/authMiddleware.js";
import authorize from "../../shared/middleware/authorize.js";

const router = Router();

router.use(authMiddleware, authorize("ADMIN"));

/**
 * @openapi
 * /api/admin/users:
 *   get:
 *     tags: [Admin Users]
 *     summary: List users (admin)
 *     description: Returns users with order, reservation and taxi request counts. Passwords are never returned.
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Matches name or email
 *       - in: query
 *         name: role
 *         schema: { type: string, enum: [user, solver, RESTAURANT_OWNER, ADMIN] }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
 *       - in: query
 *         name: offset
 *         schema: { type: integer, minimum: 0, default: 0 }
 *     responses:
 *       200:
 *         description: Users fetched successfully
 *       400:
 *         description: Invalid query parameters
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get("/", userController.getUsers);

export default router;