import { today } from "../event/eventService.js";
import * as statsRepository from "./statsRepository.js";
import type { AdminStats } from "./statsTypes.js";

export const getAdminStats = async (): Promise<AdminStats> => {
  const [counts, todayEvents] = await Promise.all([
    statsRepository.findCounts(),
    statsRepository.findEventsOnDay(today()),
  ]);

  return { ...counts, todayEvents };
};