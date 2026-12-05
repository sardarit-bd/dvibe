import { db } from "../../config/database/index.js";
import type {
  CreateSunsetSpotInput,
  SunsetSpotInfo,
  UpdateSunsetSpotInput,
} from "./sunsetTypes.js";

const ORDER_BY = [{ sortOrder: "asc" as const }, { createdAt: "asc" as const }];

export const findPublicSunsetSpots = async (): Promise<SunsetSpotInfo[]> =>
  db.sunsetSpot.findMany({
    where: { status: "PUBLISHED" },
    orderBy: ORDER_BY,
  });

export const findPublicSunsetSpotById = async (
  id: string,
): Promise<SunsetSpotInfo | null> =>
  db.sunsetSpot.findFirst({ where: { id, status: "PUBLISHED" } });

export const findAllSunsetSpots = async (): Promise<SunsetSpotInfo[]> =>
  db.sunsetSpot.findMany({ orderBy: ORDER_BY });

export const findSunsetSpotById = async (
  id: string,
): Promise<SunsetSpotInfo | null> => db.sunsetSpot.findUnique({ where: { id } });

export const createSunsetSpot = async (
  input: CreateSunsetSpotInput,
): Promise<SunsetSpotInfo> => db.sunsetSpot.create({ data: input });

export const updateSunsetSpot = async (
  id: string,
  input: UpdateSunsetSpotInput,
): Promise<SunsetSpotInfo> => db.sunsetSpot.update({ where: { id }, data: input });

export const deleteSunsetSpot = async (id: string): Promise<void> => {
  await db.sunsetSpot.delete({ where: { id } });
};