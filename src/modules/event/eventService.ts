import AppError from "../../shared/utils/AppError.js";
import * as eventRepository from "./eventRepository.js";
import type {
  CreateEventInput,
  EventInfo,
  ListEventsQuery,
  UpdateEventInput,
} from "./eventTypes.js";

const CAPE_VERDE_TIME_ZONE = "Atlantic/Cape_Verde";

// Cape Verde calendar day at midnight UTC, matching how @db.Date values are read.
export  const today = (): Date =>
  new Date(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: CAPE_VERDE_TIME_ZONE,
    }).format(new Date()),
  );

const assertDateRange = (
  eventDate: string,
  endDate: string | null | undefined,
): void => {
  if (endDate && endDate < eventDate) {
    throw new AppError("endDate must not be before eventDate", 400);
  }
};

export const getEvents = async (
  query: ListEventsQuery,
): Promise<EventInfo[]> => {
  return eventRepository.findPublicEvents({
    from: query.upcoming ? today() : undefined,
    restaurantId: query.restaurantId,
    limit: query.limit,
    offset: query.offset,
  });
};

export const getEvent = async (id: string): Promise<EventInfo> => {
  const event = await eventRepository.findPublicEventById(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  return event;
};

export const getAdminEvents = async (
  query: ListEventsQuery,
): Promise<EventInfo[]> => {
  return eventRepository.findAllEvents({
    from: query.upcoming ? today() : undefined,
    limit: query.limit,
    offset: query.offset,
  });
};

export const getAdminEvent = async (id: string): Promise<EventInfo> => {
  const event = await eventRepository.findEventById(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  return event;
};

export const createEvent = async (
  input: CreateEventInput,
): Promise<EventInfo> => {
  assertDateRange(input.eventDate, input.endDate);

  return eventRepository.createEvent(input);
};

export const updateEvent = async (
  id: string,
  input: UpdateEventInput,
): Promise<EventInfo> => {
  const existing = await getAdminEvent(id);

  assertDateRange(
    input.eventDate ?? existing.eventDate,
    input.endDate === undefined ? existing.endDate : input.endDate,
  );

  return eventRepository.updateEvent(id, input);
};

export const deleteEvent = async (id: string): Promise<void> => {
  await getAdminEvent(id);
  await eventRepository.deleteEvent(id);
};