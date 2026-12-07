import { Request, Response, NextFunction } from "express";
import * as statsService from "./statsService.js";
import sendResponse from "../../shared/utils/response.js";

export const getAdminStats = async (
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const stats = await statsService.getAdminStats();
    sendResponse(res, 200, true, "Stats fetched successfully", stats);
  } catch (error) {
    next(error);
  }
};