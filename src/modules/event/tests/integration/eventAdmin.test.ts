import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import request from "supertest";
import type { NextFunction, Request, Response } from "express";
import AppError from "../../../../shared/utils/AppError.js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFn = (...args: any[]) => any;

const mockDb = {
  event: {
    findMany: jest.fn<AnyFn>(),
    findFirst: jest.fn<AnyFn>(),
    findUnique: jest.fn<AnyFn>(),
    create: jest.fn<AnyFn>(),
    update: jest.fn<AnyFn>(),
    delete: jest.fn<AnyFn>(),
  },
};

jest.unstable_mockModule("../../../../config/database/index.js", () => ({
  db: mockDb,
}));

jest.unstable_mockModule(
  "../../../../shared/middleware/authMiddleware.js",
  () => ({
    default: (req: Request, _res: Response, next: NextFunction) => {
      const role = req.headers["x-test-role"];

      if (typeof role !== "string") {
        next(new AppError("Unauthorized, token missing", 401));
        return;
      }

      (req as Request & { user: { role: string } }).user = { role };
      next();
    },
  }),
);

const { default: app } = await import("../../../../app.js");

const row = {
  id: "e1",
  title: "Friday Night Live",
  description: null,
  location: "Main Hall",
  eventDate: new Date("2026-12-01T00:00:00.000Z"),
  endDate: null,
  startTime: "20:00",
  endTime: null,
  image: null,
  category: "EVENTS",
  city: "mindelo",
  venueName: null,
  venueAddress: null,
  venueMapUrl: null,
  bookingWhatsapp: null,
  tickets: [],
  highlights: [],
  policy: [],
  status: "DRAFT",
  createdAt: new Date("2026-11-01T00:00:00.000Z"),
  updatedAt: new Date("2026-11-01T00:00:00.000Z"),
};

const validBody = {
  title: "Friday Night Live",
  location: "Main Hall",
  eventDate: "2026-12-01",
  startTime: "20:00",
};

describe("Admin Events API", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("returns 401 without authentication", async () => {
    const res = await request(app).get("/api/admin/events");

    expect(res.status).toBe(401);
  });

  it("returns 403 for a non-admin user", async () => {
    const res = await request(app)
      .get("/api/admin/events")
      .set("x-test-role", "user");

    expect(res.status).toBe(403);
    expect(mockDb.event.findMany).not.toHaveBeenCalled();
  });

  it("lists every event including drafts", async () => {
    mockDb.event.findMany.mockResolvedValue([row]);

    const res = await request(app)
      .get("/api/admin/events")
      .set("x-test-role", "ADMIN");

    expect(res.status).toBe(200);
    expect(res.body.data[0].status).toBe("DRAFT");
    expect(res.body.data[0].eventDate).toBe("2026-12-01");
    expect(mockDb.event.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: {} }),
    );
  });

  it("creates an event", async () => {
    mockDb.event.create.mockResolvedValue(row);

    const res = await request(app)
      .post("/api/admin/events")
      .set("x-test-role", "ADMIN")
      .send({
        ...validBody,
        tickets: [{ name: "Standard", price: "500 CVE" }],
      });

    expect(res.status).toBe(201);
    expect(mockDb.event.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        title: "Friday Night Live",
        eventDate: new Date("2026-12-01"),
        tickets: [{ name: "Standard", price: "500 CVE" }],
      }),
    });
  });

  it("returns 400 when a required field is missing", async () => {
    const res = await request(app)
      .post("/api/admin/events")
      .set("x-test-role", "ADMIN")
      .send({ location: "Main Hall" });

    expect(res.status).toBe(400);
    expect(mockDb.event.create).not.toHaveBeenCalled();
  });

  it("returns 400 when endDate is before eventDate", async () => {
    const res = await request(app)
      .post("/api/admin/events")
      .set("x-test-role", "ADMIN")
      .send({ ...validBody, endDate: "2026-11-30" });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain("endDate");
  });

  it("updates an event", async () => {
    mockDb.event.findUnique.mockResolvedValue(row);
    mockDb.event.update.mockResolvedValue({ ...row, status: "CANCELLED" });

    const res = await request(app)
      .patch("/api/admin/events/e1")
      .set("x-test-role", "ADMIN")
      .send({ status: "CANCELLED" });

    expect(res.status).toBe(200);
    expect(mockDb.event.update).toHaveBeenCalledWith({
      where: { id: "e1" },
      data: { status: "CANCELLED" },
    });
  });

  it("returns 400 for an empty update body", async () => {
    const res = await request(app)
      .patch("/api/admin/events/e1")
      .set("x-test-role", "ADMIN")
      .send({});

    expect(res.status).toBe(400);
  });

  it("returns 404 when updating an unknown event", async () => {
    mockDb.event.findUnique.mockResolvedValue(null);

    const res = await request(app)
      .patch("/api/admin/events/nope")
      .set("x-test-role", "ADMIN")
      .send({ status: "CANCELLED" });

    expect(res.status).toBe(404);
    expect(mockDb.event.update).not.toHaveBeenCalled();
  });

  it("deletes an event", async () => {
    mockDb.event.findUnique.mockResolvedValue(row);
    mockDb.event.delete.mockResolvedValue(row);

    const res = await request(app)
      .delete("/api/admin/events/e1")
      .set("x-test-role", "ADMIN");

    expect(res.status).toBe(200);
    expect(mockDb.event.delete).toHaveBeenCalledWith({ where: { id: "e1" } });
  });
});