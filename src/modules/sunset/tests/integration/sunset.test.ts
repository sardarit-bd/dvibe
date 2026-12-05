import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import request from "supertest";
import type { NextFunction, Request, Response } from "express";
import AppError from "../../../../shared/utils/AppError.js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFn = (...args: any[]) => any;

const mockDb = {
  sunsetSpot: {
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

const spot = {
  id: "s1",
  name: "Laginha Beach",
  description: null,
  location: "Laginha",
  bestTime: "18:15",
  image: "/image/sunset/laginha.avif",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Laginha",
  status: "PUBLISHED",
  sortOrder: 0,
  createdAt: new Date("2026-11-01T00:00:00.000Z"),
  updatedAt: new Date("2026-11-01T00:00:00.000Z"),
};

const validBody = {
  name: spot.name,
  location: spot.location,
  bestTime: spot.bestTime,
  image: spot.image,
  mapUrl: spot.mapUrl,
};

describe("Sunset spots API", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("lists published sunset spots without authentication", async () => {
    mockDb.sunsetSpot.findMany.mockResolvedValue([spot]);

    const res = await request(app).get("/api/sunset-spots");

    expect(res.status).toBe(200);
    expect(res.body.data[0].id).toBe("s1");
    expect(mockDb.sunsetSpot.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { status: "PUBLISHED" } }),
    );
  });

  it("returns 404 for an unknown public sunset spot", async () => {
    mockDb.sunsetSpot.findFirst.mockResolvedValue(null);

    const res = await request(app).get("/api/sunset-spots/nope");

    expect(res.status).toBe(404);
  });

  it("returns 403 when a non-admin creates a sunset spot", async () => {
    const res = await request(app)
      .post("/api/admin/sunset-spots")
      .set("x-test-role", "user")
      .send(validBody);

    expect(res.status).toBe(403);
    expect(mockDb.sunsetSpot.create).not.toHaveBeenCalled();
  });

  it("creates a sunset spot as admin", async () => {
    mockDb.sunsetSpot.create.mockResolvedValue(spot);

    const res = await request(app)
      .post("/api/admin/sunset-spots")
      .set("x-test-role", "ADMIN")
      .send(validBody);

    expect(res.status).toBe(201);
    expect(mockDb.sunsetSpot.create).toHaveBeenCalledWith({
      data: validBody,
    });
  });

  it("returns 400 for an invalid time", async () => {
    const res = await request(app)
      .post("/api/admin/sunset-spots")
      .set("x-test-role", "ADMIN")
      .send({ ...validBody, bestTime: "6pm" });

    expect(res.status).toBe(400);
  });

  it("deletes a sunset spot as admin", async () => {
    mockDb.sunsetSpot.findUnique.mockResolvedValue(spot);
    mockDb.sunsetSpot.delete.mockResolvedValue(spot);

    const res = await request(app)
      .delete("/api/admin/sunset-spots/s1")
      .set("x-test-role", "ADMIN");

    expect(res.status).toBe(200);
  });
});