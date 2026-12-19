import AppError from "../../shared/utils/AppError.js";
import * as restaurantService from "../restaurant/restaurantService.js";
import * as eventRepository from "./eventRepository.js";
import { assertNotPast, assertSchedulable } from "./eventService.js";
import type {
  EventInfo,
  PartnerEventCreate,
  PartnerEventUpdate,
} from "./eventTypes.js";

const findOwnedEvent = async (
  restaurantId: string,
  id: string,
): Promise<EventInfo> => {
  const event = await eventRepository.findEventByIdAndRestaurantId(
    id,
    restaurantId,
  );

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  return event;
};

export const getPartnerEvents = async (
  ownerId: string,
): Promise<EventInfo[]> => {
  const restaurant = await restaurantService.getPartnerRestaurant(ownerId);

  return eventRepository.findEventsByRestaurantId(restaurant.id);
};

export const createPartnerEvent = async (
  ownerId: string,
  input: PartnerEventCreate,
): Promise<EventInfo> => {
  assertNotPast(input.eventDate);

  const restaurant = await restaurantService.getPartnerRestaurant(ownerId);

  return eventRepository.createEvent({
    ...input,
    restaurantId: restaurant.id,
    location: restaurant.address,
    venueName: restaurant.name,
    venueAddress: restaurant.address,
    ...(restaurant.whatsappNumber
      ? { bookingWhatsapp: restaurant.whatsappNumber }
      : {}),
  });
};

export const updatePartnerEvent = async (
  ownerId: string,
  id: string,
  input: PartnerEventUpdate,
): Promise<EventInfo> => {
  const restaurant = await restaurantService.getPartnerRestaurant(ownerId);
  const existing = await findOwnedEvent(restaurant.id, id);

  assertSchedulable(existing, input);

  return eventRepository.updateEvent(id, input);
};

export const deletePartnerEvent = async (
  ownerId: string,
  id: string,
): Promise<void> => {
  const restaurant = await restaurantService.getPartnerRestaurant(ownerId);
  await findOwnedEvent(restaurant.id, id);
  await eventRepository.deleteEvent(id);
};