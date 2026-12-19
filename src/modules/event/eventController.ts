import { Request, Response, NextFunction } from "express";
import * as eventService from "./eventService.js";
import { parseListEventsQuery } from "./eventValidators.js";
import sendResponse from "../../shared/utils/response.js";
import * as eventPartnerService from "./eventPartnerService.js";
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

type AuthedRequest = Request & { user: { id: string; role: string } };

export const getPartnerEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const events = await eventPartnerService.getPartnerEvents(
      (req as AuthedRequest).user.id,
    );
    sendResponse(res, 200, true, "Events fetched successfully", events);
  } catch (error) {
    next(error);
  }
};

export const createPartnerEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const event = await eventPartnerService.createPartnerEvent(
      (req as AuthedRequest).user.id,
      req.body,
    );
    sendResponse(res, 201, true, "Event created successfully", event);
  } catch (error) {
    next(error);
  }
};

export const updatePartnerEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const event = await eventPartnerService.updatePartnerEvent(
      (req as AuthedRequest).user.id,
      req.params.id as string,
      req.body,
    );
    sendResponse(res, 200, true, "Event updated successfully", event);
  } catch (error) {
    next(error);
  }
};

export const deletePartnerEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    await eventPartnerService.deletePartnerEvent(
      (req as AuthedRequest).user.id,
      id,
    );
    sendResponse(res, 200, true, "Event deleted successfully", { id });
  } catch (error) {
    next(error);
  }
};
