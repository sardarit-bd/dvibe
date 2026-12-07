import { db } from "../../config/database/index.js";
import type { StatsCounts, TodayEvent } from "./statsTypes.js";

export const findCounts = async (): Promise<StatsCounts> => {
  const [
    totalUsers,
    partners,
    totalRestaurants,
    activeRestaurants,
    totalDrivers,
    availableDrivers,
    publishedSunsetSpots,
    publishedEvents,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { role: "RESTAURANT_OWNER" } }),
    db.restaurant.count(),
    db.restaurant.count({ where: { status: { not: "INACTIVE" } } }),
    db.driver.count(),
    db.driver.count({ where: { isAvailable: true } }),
    db.sunsetSpot.count({ where: { status: "PUBLISHED" } }),
    db.event.count({ where: { status: "PUBLISHED" } }),
  ]);

  return {
    users: { total: totalUsers, partners },
    restaurants: { total: totalRestaurants, active: activeRestaurants },
    drivers: { total: totalDrivers, available: availableDrivers },
    publishedSunsetSpots,
    publishedEvents,
  };
};

export const findEventsOnDay = async (day: Date): Promise<TodayEvent[]> => {
  return db.event.findMany({
    where: {
      OR: [
        { eventDate: day },
        { eventDate: { lte: day }, endDate: { gte: day } },
      ],
    },
    orderBy: [{ startTime: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      location: true,
      startTime: true,
      endTime: true,
      category: true,
      status: true,
    },
  });
};