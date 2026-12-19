import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import AppError from "../../../../shared/utils/AppError.js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyAsyncFn = (...args: any[]) => Promise<any>;
const mockFn = () => jest.fn<AnyAsyncFn>();

const repo = {
  findEventsByRestaurantId: mockFn(),
  findEventByIdAndRestaurantId: mockFn(),
  createEvent: mockFn(),
  updateEvent: mockFn(),
  deleteEvent: mockFn(),
};

const restaurantService = {
  getPartnerRestaurant: mockFn(),
};

jest.unstable_mockModule("../../eventRepository.js", () => ({ ...repo }));
jest.unstable_mockModule("../../../restaurant/restaurantService.js", () => ({
  ...restaurantService,
}));

const service = await import("../../eventPartnerService.js");

const restaurant = {
  id: "r1",
  name: "Caravela",
  address: "Rua da Praia",
  whatsappNumber: "+2389911111",
};

describe("eventPartnerService", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    restaurantService.getPartnerRestaurant.mockResolvedValue(restaurant);
  });

  it("returns an empty list when the restaurant has no events", async () => {
    repo.findEventsByRestaurantId.mockResolvedValue([]);

    await expect(service.getPartnerEvents("u1")).resolves.toEqual([]);
    expect(repo.findEventsByRestaurantId).toHaveBeenCalledWith("r1");
  });

  it("throws 404 when the owner has no restaurant", async () => {
    restaurantService.getPartnerRestaurant.mockRejectedValue(
      new AppError("Restaurant not found", 404),
    );

    await expect(service.getPartnerEvents("u1")).rejects.toMatchObject({
      statusCode: 404,
      message: "Restaurant not found",
    });
    expect(repo.findEventsByRestaurantId).not.toHaveBeenCalled();
  });

  it("creates an event linked to the restaurant with its venue details", async () => {
    repo.createEvent.mockResolvedValue({ id: "e1" });

    await service.createPartnerEvent("u1", {
      title: "Live night",
      eventDate: "2026-12-31",
      startTime: "20:00",
    });

    expect(repo.createEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Live night",
        restaurantId: "r1",
        location: "Rua da Praia",
        venueName: "Caravela",
        venueAddress: "Rua da Praia",
        bookingWhatsapp: "+2389911111",
      }),
    );
  });

  it("omits bookingWhatsapp when the restaurant has no number", async () => {
    restaurantService.getPartnerRestaurant.mockResolvedValue({
      ...restaurant,
      whatsappNumber: null,
    });
    repo.createEvent.mockResolvedValue({ id: "e1" });

    await service.createPartnerEvent("u1", {
      title: "Live night",
      eventDate: "2026-12-31",
      startTime: "20:00",
    });

    expect(repo.createEvent.mock.calls[0]![0]).not.toHaveProperty(
      "bookingWhatsapp",
    );
  });

  it("updates an event owned by the restaurant", async () => {
    repo.findEventByIdAndRestaurantId.mockResolvedValue({ id: "e1" });
    repo.updateEvent.mockResolvedValue({ id: "e1", status: "PUBLISHED" });

    await service.updatePartnerEvent("u1", "e1", { status: "PUBLISHED" });

    expect(repo.findEventByIdAndRestaurantId).toHaveBeenCalledWith("e1", "r1");
    expect(repo.updateEvent).toHaveBeenCalledWith("e1", {
      status: "PUBLISHED",
    });
  });

  it("throws 404 when updating an event of another restaurant", async () => {
    repo.findEventByIdAndRestaurantId.mockResolvedValue(null);

    await expect(
      service.updatePartnerEvent("u1", "other", { title: "Hacked" }),
    ).rejects.toMatchObject({ statusCode: 404, message: "Event not found" });
    expect(repo.updateEvent).not.toHaveBeenCalled();
  });

  it("deletes an event owned by the restaurant", async () => {
    repo.findEventByIdAndRestaurantId.mockResolvedValue({ id: "e1" });
    repo.deleteEvent.mockResolvedValue(undefined);

    await service.deletePartnerEvent("u1", "e1");

    expect(repo.deleteEvent).toHaveBeenCalledWith("e1");
  });

  it("throws 404 when deleting an event of another restaurant", async () => {
    repo.findEventByIdAndRestaurantId.mockResolvedValue(null);

    await expect(
      service.deletePartnerEvent("u1", "other"),
    ).rejects.toMatchObject({ statusCode: 404 });
    expect(repo.deleteEvent).not.toHaveBeenCalled();
  });
});