import { Router } from "express";
import * as uploadController from "./uploadController.js";
import authMiddleware from "../../shared/middleware/authMiddleware.js";
import authorize from "../../shared/middleware/authorize.js";
import {
  cleanupUploadOnError,
  uploadSingleImage,
} from "../media/mediaStorage.js";

const uploadRouter = Router();

/**
 * @openapi
 * /api/admin/uploads:
 *   post:
 *     tags: [Admin Uploads]
 *     summary: Upload an image (admin)
 *     description: Multipart form with a single "file" field (JPEG, PNG or WebP, max 5 MB). Returns the public image URL.
 *     responses:
 *       201:
 *         description: Image uploaded successfully
 *       400:
 *         description: Invalid file
 *       413:
 *         description: File too large
 */
uploadRouter.post(
  "/",
  authMiddleware,
  authorize("ADMIN"),
  uploadSingleImage,
  uploadController.uploadImage,
  cleanupUploadOnError,
);

export default uploadRouter;