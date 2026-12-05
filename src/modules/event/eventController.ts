import { Request, Response, NextFunction } from "express";
import * as eventService from "./eventService.js";
import { parseListEventsQuery } from "./eventValidators.js";
import sendResponse from "../../shared/utils/response.js";

export const getEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = await parseListEventsQuery(req.query);
    const events = await eventService.getEvents(query);
    sendResponse(res, 200, true, "Events fetched successfully", events);
  } catch (error) {
    next(error);
  }
};

export const getEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const event = await eventService.getEvent(req.params.id as string);
    sendResponse(res, 200, true, "Event fetched successfully", event);
  } catch (error) {
    next(error);
  }
};

export const getAdminEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = await parseListEventsQuery({
      upcoming: "false",
      ...req.query,
    });
    const events = await eventService.getAdminEvents(query);
    sendResponse(res, 200, true, "Events fetched successfully", events);
  } catch (error) {
    next(error);
  }
};

export const getAdminEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const event = await eventService.getAdminEvent(req.params.id as string);
    sendResponse(res, 200, true, "Event fetched successfully", event);
  } catch (error) {
    next(error);
  }
};

export const createEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const event = await eventService.createEvent(req.body);
    sendResponse(res, 201, true, "Event created successfully", event);
  } catch (error) {
    next(error);
  }
};

export const updateEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const event = await eventService.updateEvent(
      req.params.id as string,
      req.body,
    );
    sendResponse(res, 200, true, "Event updated successfully", event);
  } catch (error) {
    next(error);
  }
};

export const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    await eventService.deleteEvent(id);
    sendResponse(res, 200, true, "Event deleted successfully", { id });
  } catch (error) {
    next(error);
  }
};