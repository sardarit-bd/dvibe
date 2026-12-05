import AppError from "../../shared/utils/AppError.js";
import * as sunsetRepository from "./sunsetRepository.js";
import type {
  CreateSunsetSpotInput,
  SunsetSpotInfo,
  UpdateSunsetSpotInput,
} from "./sunsetTypes.js";

const NOT_FOUND = "Sunset spot not found";

export const getSunsetSpots = async (): Promise<SunsetSpotInfo[]> =>
  sunsetRepository.findPublicSunsetSpots();

export const getSunsetSpot = async (id: string): Promise<SunsetSpotInfo> => {
  const spot = await sunsetRepository.findPublicSunsetSpotById(id);

  if (!spot) {
    throw new AppError(NOT_FOUND, 404);
  }

  return spot;
};

export const getAdminSunsetSpots = async (): Promise<SunsetSpotInfo[]> =>
  sunsetRepository.findAllSunsetSpots();

export const getAdminSunsetSpot = async (
  id: string,
): Promise<SunsetSpotInfo> => {
  const spot = await sunsetRepository.findSunsetSpotById(id);

  if (!spot) {
    throw new AppError(NOT_FOUND, 404);
  }

  return spot;
};

export const createSunsetSpot = async (
  input: CreateSunsetSpotInput,
): Promise<SunsetSpotInfo> => sunsetRepository.createSunsetSpot(input);

export const updateSunsetSpot = async (
  id: string,
  input: UpdateSunsetSpotInput,
): Promise<SunsetSpotInfo> => {
  await getAdminSunsetSpot(id);

  return sunsetRepository.updateSunsetSpot(id, input);
};

export const deleteSunsetSpot = async (id: string): Promise<void> => {
  await getAdminSunsetSpot(id);
  await sunsetRepository.deleteSunsetSpot(id);
};