export type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED";
export type EventCategory = "LIVE_MUSIC" | "EVENTS" | "NIGHTLIFE";

export interface EventTicket {
  name: string;
  price: string;
  description?: string | undefined;
}

export interface EventHighlight {
  title: string;
  description: string;
}

export interface EventPolicyTerm {
  title: string;
  text: string;
}

export interface EventInfo {
  id: string;
  title: string;
  description: string | null;
  location: string;
  eventDate: string;
  endDate: string | null;
  startTime: string;
  endTime: string | null;
  image: string | null;
  category: EventCategory;
  city: string;
  venueName: string | null;
  venueAddress: string | null;
  venueMapUrl: string | null;
  bookingWhatsapp: string | null;
  tickets: EventTicket[];
  highlights: EventHighlight[];
  policy: EventPolicyTerm[];
  status: EventStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListEventsQuery {
  upcoming: boolean;
  limit: number;
  offset: number;
}

export interface FindEventsOptions {
  from?: Date | undefined;
  limit: number;
  offset: number;
}

export type UpdateEventInput = Partial<
  Omit<EventInfo, "id" | "createdAt" | "updatedAt">
>;

export type CreateEventInput = UpdateEventInput &
  Pick<EventInfo, "title" | "location" | "eventDate" | "startTime">;