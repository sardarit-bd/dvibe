import { db } from "../../config/database/index.js";
import type {
  CreateEventInput,
  EventHighlight,
  EventInfo,
  EventPolicyTerm,
  EventStatus,
  EventTicket,
  FindEventsOptions,
  UpdateEventInput,
} from "./eventTypes.js";

type EventRow = Omit<
  EventInfo,
  "eventDate" | "endDate" | "tickets" | "highlights" | "policy"
> & {
  eventDate: Date;
  endDate: Date | null;
  tickets: unknown;
  highlights: unknown;
  policy: unknown;
};

const PUBLIC_STATUSES: EventStatus[] = ["PUBLISHED", "CANCELLED"];

const toDateString = (date: Date): string => date.toISOString().slice(0, 10);

const toEvent = (row: EventRow): EventInfo => ({
  ...row,
  eventDate: toDateString(row.eventDate),
  endDate: row.endDate ? toDateString(row.endDate) : null,
  tickets: row.tickets as EventTicket[],
  highlights: row.highlights as EventHighlight[],
  policy: row.policy as EventPolicyTerm[],
});

// Prisma's Json input type rejects optional/undefined keys, so values are normalised to plain JSON.
const toJson = (value: unknown) => JSON.parse(JSON.stringify(value));

const toData = ({
  eventDate,
  endDate,
  tickets,
  highlights,
  policy,
  ...rest
}: UpdateEventInput) => ({
  ...rest,
  ...(eventDate !== undefined && { eventDate: new Date(eventDate) }),
  ...(endDate !== undefined && {
    endDate: endDate === null ? null : new Date(endDate),
  }),
  ...(tickets !== undefined && { tickets: toJson(tickets) }),
  ...(highlights !== undefined && { highlights: toJson(highlights) }),
  ...(policy !== undefined && { policy: toJson(policy) }),
});

export const findPublicEvents = async (
  options: FindEventsOptions,
): Promise<EventInfo[]> => {
  const rows = await db.event.findMany({
    where: {
      status: { in: PUBLIC_STATUSES },
      ...(options.restaurantId ? { restaurantId: options.restaurantId } : {}),
      ...(options.from
        ? {
            OR: [
              { eventDate: { gte: options.from } },
              { endDate: { gte: options.from } },
            ],
          }
        : {}),
    },
    orderBy: [{ eventDate: "asc" }, { startTime: "asc" }, { createdAt: "asc" }],
    skip: options.offset,
    take: options.limit,
  });

  return rows.map(toEvent);
};

export const findPublicEventById = async (
  id: string,
): Promise<EventInfo | null> => {
  const row = await db.event.findFirst({
    where: { id, status: { in: PUBLIC_STATUSES } },
  });

  return row ? toEvent(row) : null;
};

export const findAllEvents = async (
  options: FindEventsOptions,
): Promise<EventInfo[]> => {
  const rows = await db.event.findMany({
    where: options.from ? { eventDate: { gte: options.from } } : {},
    orderBy: [{ eventDate: "desc" }, { startTime: "desc" }],
    skip: options.offset,
    take: options.limit,
  });

  return rows.map(toEvent);
};

export const findEventById = async (id: string): Promise<EventInfo | null> => {
  const row = await db.event.findUnique({ where: { id } });

  return row ? toEvent(row) : null;
};
export const findEventsByRestaurantId = async (
  restaurantId: string,
): Promise<EventInfo[]> => {
  const rows = await db.event.findMany({
    where: { restaurantId },
    orderBy: [{ eventDate: "desc" }, { startTime: "desc" }],
  });

  return rows.map(toEvent);
};

export const findEventByIdAndRestaurantId = async (
  id: string,
  restaurantId: string,
): Promise<EventInfo | null> => {
  const row = await db.event.findFirst({ where: { id, restaurantId } });

  return row ? toEvent(row) : null;
};
export const createEvent = async (
  input: CreateEventInput,
): Promise<EventInfo> => {
  const row = await db.event.create({
    data: {
      ...toData(input),
      title: input.title,
      location: input.location,
      eventDate: new Date(input.eventDate),
      startTime: input.startTime,
    },
  });

  return toEvent(row);
};

export const updateEvent = async (
  id: string,
  input: UpdateEventInput,
): Promise<EventInfo> => {
  const row = await db.event.update({ where: { id }, data: toData(input) });

  return toEvent(row);
};

export const deleteEvent = async (id: string): Promise<void> => {
  await db.event.delete({ where: { id } });
};
