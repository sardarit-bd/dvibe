import { describe, it, expect, beforeEach, jest } from "@jest/globals";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyAsyncFn = (...args: any[]) => Promise<any>;
const mockFn = () => jest.fn<AnyAsyncFn>();

const repo = {
  findPublicSunsetSpots: mockFn(),
  findPublicSunsetSpotById: mockFn(),
  findAllSunsetSpots: mockFn(),
  findSunsetSpotById: mockFn(),
  createSunsetSpot: mockFn(),
  updateSunsetSpot: mockFn(),
  deleteSunsetSpot: mockFn(),
};

jest.unstable_mockModule("../../sunsetRepository.js", () => ({ ...repo }));

const service = await import("../../sunsetService.js");

describe("sunsetService", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("returns published sunset spots", async () => {
    repo.findPublicSunsetSpots.mockResolvedValue([{ id: "s1" }]);

    await expect(service.getSunsetSpots()).resolves.toEqual([{ id: "s1" }]);
  });

  it("throws 404 for an unknown public sunset spot", async () => {
    repo.findPublicSunsetSpotById.mockResolvedValue(null);

    await expect(service.getSunsetSpot("nope")).rejects.toMatchObject({
      statusCode: 404,
      message: "Sunset spot not found",
    });
  });

  it("does not update an unknown sunset spot", async () => {
    repo.findSunsetSpotById.mockResolvedValue(null);

    await expect(
      service.updateSunsetSpot("nope", { name: "New" }),
    ).rejects.toMatchObject({ statusCode: 404 });
    expect(repo.updateSunsetSpot).not.toHaveBeenCalled();
  });

  it("does not delete an unknown sunset spot", async () => {
    repo.findSunsetSpotById.mockResolvedValue(null);

    await expect(service.deleteSunsetSpot("nope")).rejects.toMatchObject({
      statusCode: 404,
    });
    expect(repo.deleteSunsetSpot).not.toHaveBeenCalled();
  });
});