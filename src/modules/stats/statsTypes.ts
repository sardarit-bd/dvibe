import type { EventInfo } from "../event/eventTypes.js";

export type TodayEvent = Pick<
  EventInfo,
  "id" | "title" | "location" | "startTime" | "endTime" | "category" | "status"
>;

export type StatsCounts = {
  users: { total: number; partners: number };
  restaurants: { total: number; active: number };
  drivers: { total: number; available: number };
  publishedSunsetSpots: number;
  publishedEvents: number;
};

export type AdminStats = StatsCounts & { todayEvents: TodayEvent[] };