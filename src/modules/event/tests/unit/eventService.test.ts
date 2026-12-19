import { describe, it, expect, beforeEach, jest } from "@jest/globals";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyAsyncFn = (...args: any[]) => Promise<any>;
const mockFn = () => jest.fn<AnyAsyncFn>();

const repo = {
  findPublicEvents: mockFn(),
  findPublicEventById: mockFn(),
  findEventById: mockFn(),
  createEvent: mockFn(),
  updateEvent: mockFn(),
};

jest.unstable_mockModule("../../eventRepository.js", () => ({ ...repo }));

const service = await import("../../eventService.js");

const dayOffset = (days: number): string => {
  const date = service.today();
  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
};

const existingEvent = (overrides: Record<string, unknown> = {}) => ({
  id: "e1",
  title: "Old event",
  eventDate: dayOffset(-5),
  endDate: null,
  status: "DRAFT",
  ...overrides,
});

describe("eventService", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("passes today's date when upcoming is true", async () => {
    repo.findPublicEvents.mockResolvedValue([]);

    await service.getEvents({ upcoming: true, limit: 20, offset: 0 });

    const arg = repo.findPublicEvents.mock.calls[0]![0] as {
      from: Date;
      limit: number;
      offset: number;
    };
    expect(arg.from).toBeInstanceOf(Date);
    expect(arg.from.getUTCHours()).toBe(0);
    expect(arg.limit).toBe(20);
    expect(arg.offset).toBe(0);
  });

  it("passes no date filter when upcoming is false", async () => {
    repo.findPublicEvents.mockResolvedValue([]);

    await service.getEvents({ upcoming: false, limit: 5, offset: 10 });

    expect(repo.findPublicEvents).toHaveBeenCalledWith({
      from: undefined,
      limit: 5,
      offset: 10,
    });
  });

  it("returns an event", async () => {
    repo.findPublicEventById.mockResolvedValue({ id: "e1" });

    await expect(service.getEvent("e1")).resolves.toEqual({ id: "e1" });
  });

  it("throws 404 when the event is not found", async () => {
    repo.findPublicEventById.mockResolvedValue(null);

    await expect(service.getEvent("nope")).rejects.toMatchObject({
      statusCode: 404,
      message: "Event not found",
    });
  });

  describe("createEvent", () => {
    const input = (eventDate: string) => ({
      title: "Party",
      location: "Mindelo",
      eventDate,
      startTime: "20:00",
    });

    it("rejects a past event date", async () => {
      await expect(
        service.createEvent(input(dayOffset(-1))),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: "Event date cannot be in the past",
      });
      expect(repo.createEvent).not.toHaveBeenCalled();
    });

    it("accepts today's date", async () => {
      repo.createEvent.mockResolvedValue({ id: "e1" });

      await expect(service.createEvent(input(dayOffset(0)))).resolves.toEqual({
        id: "e1",
      });
    });
  });

  describe("updateEvent", () => {
    beforeEach(() => {
      repo.updateEvent.mockResolvedValue({ id: "e1" });
    });

    it("rejects moving the date into the past", async () => {
      repo.findEventById.mockResolvedValue(
        existingEvent({ eventDate: dayOffset(3) }),
      );

      await expect(
        service.updateEvent("e1", { eventDate: dayOffset(-1) }),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: "Event date cannot be in the past",
      });
      expect(repo.updateEvent).not.toHaveBeenCalled();
    });

    it("allows editing other fields of an expired event", async () => {
      repo.findEventById.mockResolvedValue(existingEvent());

      await service.updateEvent("e1", { title: "New title" });

      expect(repo.updateEvent).toHaveBeenCalledWith("e1", {
        title: "New title",
      });
    });

    it("allows resending an unchanged past date", async () => {
      const event = existingEvent();
      repo.findEventById.mockResolvedValue(event);

      await service.updateEvent("e1", { eventDate: event.eventDate });

      expect(repo.updateEvent).toHaveBeenCalled();
    });

    it("rejects publishing an expired draft", async () => {
      repo.findEventById.mockResolvedValue(existingEvent());

      await expect(
        service.updateEvent("e1", { status: "PUBLISHED" }),
      ).rejects.toMatchObject({ statusCode: 400 });
      expect(repo.updateEvent).not.toHaveBeenCalled();
    });

    it("allows publishing a draft that is still upcoming", async () => {
      repo.findEventById.mockResolvedValue(
        existingEvent({ eventDate: dayOffset(2) }),
      );

      await service.updateEvent("e1", { status: "PUBLISHED" });

      expect(repo.updateEvent).toHaveBeenCalled();
    });

    it("allows unpublishing an expired published event", async () => {
      repo.findEventById.mockResolvedValue(
        existingEvent({ status: "PUBLISHED" }),
      );

      await service.updateEvent("e1", { status: "DRAFT" });

      expect(repo.updateEvent).toHaveBeenCalled();
    });

    it("allows publishing a multi-day event that has not ended", async () => {
      repo.findEventById.mockResolvedValue(
        existingEvent({ eventDate: dayOffset(-1), endDate: dayOffset(2) }),
      );

      await service.updateEvent("e1", { status: "PUBLISHED" });

      expect(repo.updateEvent).toHaveBeenCalled();
    });
  });
});