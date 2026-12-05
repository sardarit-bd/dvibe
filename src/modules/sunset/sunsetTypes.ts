export type SunsetSpotStatus = "DRAFT" | "PUBLISHED";

export interface SunsetSpotInfo {
  id: string;
  name: string;
  description: string | null;
  location: string;
  bestTime: string;
  image: string;
  mapUrl: string;
  status: SunsetSpotStatus;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export type UpdateSunsetSpotInput = Partial<
  Omit<SunsetSpotInfo, "id" | "createdAt" | "updatedAt">
>;

export type CreateSunsetSpotInput = UpdateSunsetSpotInput &
  Pick<SunsetSpotInfo, "name" | "location" | "bestTime" | "image" | "mapUrl">;