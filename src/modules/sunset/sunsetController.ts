import { Request, Response, NextFunction } from "express";
import * as sunsetService from "./sunsetService.js";
import sendResponse from "../../shared/utils/response.js";

export const getSunsetSpots = async (
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const spots = await sunsetService.getSunsetSpots();
    sendResponse(res, 200, true, "Sunset spots fetched successfully", spots);
  } catch (error) {
    next(error);
  }
};

export const getSunsetSpot = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const spot = await sunsetService.getSunsetSpot(req.params.id as string);
    sendResponse(res, 200, true, "Sunset spot fetched successfully", spot);
  } catch (error) {
    next(error);
  }
};

export const getAdminSunsetSpots = async (
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const spots = await sunsetService.getAdminSunsetSpots();
    sendResponse(res, 200, true, "Sunset spots fetched successfully", spots);
  } catch (error) {
    next(error);
  }
};

export const getAdminSunsetSpot = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const spot = await sunsetService.getAdminSunsetSpot(
      req.params.id as string,
    );
    sendResponse(res, 200, true, "Sunset spot fetched successfully", spot);
  } catch (error) {
    next(error);
  }
};

export const createSunsetSpot = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const spot = await sunsetService.createSunsetSpot(req.body);
    sendResponse(res, 201, true, "Sunset spot created successfully", spot);
  } catch (error) {
    next(error);
  }
};

export const updateSunsetSpot = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const spot = await sunsetService.updateSunsetSpot(
      req.params.id as string,
      req.body,
    );
    sendResponse(res, 200, true, "Sunset spot updated successfully", spot);
  } catch (error) {
    next(error);
  }
};

export const deleteSunsetSpot = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    await sunsetService.deleteSunsetSpot(id);
    sendResponse(res, 200, true, "Sunset spot deleted successfully", { id });
  } catch (error) {
    next(error);
  }
};