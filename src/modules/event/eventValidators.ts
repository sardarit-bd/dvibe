import * as yup from "yup";
import AppError from "../../shared/utils/AppError.js";
import {
  imageReferenceSchema,
  mapUrlSchema,
  timeSchema,
} from "../../shared/utils/fieldSchemas.js";
import type { ListEventsQuery } from "./eventTypes.js";

export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

export const EVENT_STATUSES = ["DRAFT", "PUBLISHED", "CANCELLED"] as const;
export const EVENT_CATEGORIES = ["LIVE_MUSIC", "EVENTS", "NIGHTLIFE"] as const;
export const EVENT_CITIES = ["mindelo", "praia"] as const;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const WHATSAPP_PATTERN = /^\+?[\d\s]{7,20}$/;

export const listEventsQuerySchema = yup.object({
  upcoming: yup
    .boolean()
    .typeError("upcoming must be true or false")
    .default(true),
  limit: yup
    .number()
    .typeError("limit must be a number")
    .integer("limit must be an integer")
    .min(1, "limit must be at least 1")
    .max(MAX_LIMIT, `limit cannot exceed ${MAX_LIMIT}`)
    .default(DEFAULT_LIMIT),
  offset: yup
    .number()
    .typeError("offset must be a number")
    .integer("offset must be an integer")
    .min(0, "offset cannot be negative")
    .default(0),
  restaurantId: yup.string().trim(),
});

export const parseListEventsQuery = async (
  query: unknown,
): Promise<ListEventsQuery> => {
  try {
    return await listEventsQuerySchema.validate(query, {
      abortEarly: false,
      stripUnknown: true,
    });
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      throw new AppError(error.errors.join(", "), 400);
    }
    throw error;
  }
};

const dateSchema = () =>
  yup
    .string()
    .matches(DATE_PATTERN, "Date must use YYYY-MM-DD format")
    .test("real-date", "Date is not a valid calendar date", (value) => {
      if (!value) return true;
      const parsed = new Date(value);
      return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === value
      );
    });

const optionalText = (max: number) => yup.string().trim().max(max).nullable();

const ticketSchema = yup.object({
  name: yup.string().trim().max(100).required(),
  price: yup.string().trim().max(50).required(),
  description: yup.string().trim().max(250),
});

const highlightSchema = yup.object({
  title: yup.string().trim().max(100).required(),
  description: yup.string().trim().max(250).required(),
});

const policySchema = yup.object({
  title: yup.string().trim().max(100).required(),
  text: yup.string().trim().max(500).required(),
});

const eventFields = {
  title: yup.string().trim().max(150),
  description: yup.string().trim().max(2000).nullable(),
  location: yup.string().trim().max(150),
  eventDate: dateSchema(),
  endDate: dateSchema().nullable(),
  startTime: timeSchema(),
  endTime: timeSchema().nullable(),
  image: imageReferenceSchema().nullable(),
  category: yup.string().oneOf([...EVENT_CATEGORIES]),
  city: yup.string().oneOf([...EVENT_CITIES]),
  venueName: optionalText(150),
  venueAddress: optionalText(250),
  venueMapUrl: mapUrlSchema().nullable(),
  bookingWhatsapp: yup
    .string()
    .trim()
    .matches(WHATSAPP_PATTERN, "bookingWhatsapp must be a valid phone number")
    .nullable(),
  tickets: yup.array(ticketSchema).max(10),
  highlights: yup.array(highlightSchema).max(10),
  policy: yup.array(policySchema).max(10),
  status: yup.string().oneOf([...EVENT_STATUSES]),
};

export const createEventSchema = yup.object({
  ...eventFields,
  title: eventFields.title.required("title is required"),
  location: eventFields.location.required("location is required"),
  eventDate: eventFields.eventDate.required("eventDate is required"),
  startTime: eventFields.startTime.required("startTime is required"),
});

export const updateEventSchema = yup
  .object(eventFields)
  .test("not-empty", "At least one field is required", (value) =>
    Object.values(value ?? {}).some((field) => field !== undefined),
  );

export const PARTNER_EVENT_STATUSES = ["DRAFT", "PUBLISHED"] as const;

const emptyToNull = <T>(value: T): T | null =>
  (value as unknown) === "" ? null : value;

const partnerEventFields = {
  title: eventFields.title,
  description: eventFields.description.transform(emptyToNull),
  eventDate: eventFields.eventDate,
  startTime: eventFields.startTime,
  endTime: eventFields.endTime.transform(emptyToNull),
  image: eventFields.image.transform(emptyToNull),
  capacity: yup
    .number()
    .typeError("capacity must be a number")
    .integer("capacity must be an integer")
    .min(1, "capacity must be at least 1")
    .nullable()
    .transform((value, original) => (original === "" ? null : value)),
  status: yup.string().oneOf([...PARTNER_EVENT_STATUSES]),
};

export const createPartnerEventSchema = yup.object({
  ...partnerEventFields,
  title: partnerEventFields.title.required("title is required"),
  eventDate: partnerEventFields.eventDate.required("eventDate is required"),
  startTime: partnerEventFields.startTime.required("startTime is required"),
});

export const updatePartnerEventSchema = yup
  .object(partnerEventFields)
  .test("not-empty", "At least one field is required", (value) =>
    Object.values(value ?? {}).some((field) => field !== undefined),
  );
