import type { Request, Response, NextFunction } from "express";
import AppError from "../../shared/utils/AppError.js";
import sendResponse from "../../shared/utils/response.js";
import { hasValidImageSignature } from "../media/mediaStorage.js";

const getPublicBaseUrl = (req: Request): string =>
  process.env.PUBLIC_API_URL ?? `${req.protocol}://${req.get("host")}`;

export const uploadImage = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.file) {
      throw new AppError('Image file is required, use the "file" field', 400);
    }

    const isValid = await hasValidImageSignature(
      req.file.path,
      req.file.mimetype,
    );

    if (!isValid) {
      throw new AppError("File content does not match an allowed image type", 400);
    }

    sendResponse(res, 201, true, "Image uploaded successfully", {
      url: `${getPublicBaseUrl(req)}/uploads/${req.file.filename}`,
    });
  } catch (error) {
    next(error);
  }
};