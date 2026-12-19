import { describe, it, expect, beforeEach, jest } from "@jest/globals";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyAsyncFn = (...args: any[]) => Promise<any>;
const mockFn = () => jest.fn<AnyAsyncFn>();

const repo = {
  findPublicRestaurant: mockFn(),
  findOwnerRestaurantId: mockFn(),
  findOrderForReview: mockFn(),
  createReview: mockFn(),
  findApprovedReviews: mockFn(),
  getApprovedSummary: mockFn(),
  findRestaurantReviews: mockFn(),
  findOwnedReviewById: mockFn(),
  updateReviewStatus: mockFn(),
};

jest.unstable_mockModule("../../reviewRepository.js", () => ({ ...repo }));

const service = await import("../../reviewService.js");

const completedOrder = {
  id: "o1",
  restaurantId: "r1",
  customerName: "Sam",
  status: "COMPLETED",
  review: null,
};

describe("reviewService", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    repo.findPublicRestaurant.mockResolvedValue({ id: "r1" });
    repo.findOwnerRestaurantId.mockResolvedValue({ id: "r1" });
  });

  it("returns approved reviews with a rounded average", async () => {
    repo.findApprovedReviews.mockResolvedValue({ reviews: [], total: 3 });
    repo.getApprovedSummary.mockResolvedValue({ average: 4.3333, count: 3 });

    const result = await service.getPublicReviews("r1", { page: 1, limit: 20 });

    expect(result.summary).toEqual({ average: 4.3, count: 3 });
    expect(result.pagination).toEqual({
      page: 1,
      limit: 20,
      total: 3,
      totalPages: 1,
    });
  });

  it("throws 404 for an unknown public restaurant", async () => {
    repo.findPublicRestaurant.mockResolvedValue(null);

    await expect(
      service.getPublicReviews("nope", { page: 1, limit: 20 }),
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it("throws 404 when the owner has no restaurant", async () => {
    repo.findOwnerRestaurantId.mockResolvedValue(null);

    await expect(
      service.getPartnerReviews("u1", { page: 1, limit: 20 }),
    ).rejects.toMatchObject({ statusCode: 404, message: "Restaurant not found" });
  });

  it("updates the status of an owned review", async () => {
    repo.findOwnedReviewById.mockResolvedValue({ id: "v1" });
    repo.updateReviewStatus.mockResolvedValue({ id: "v1", status: "APPROVED" });

    await service.updateReviewStatus("u1", "v1", "APPROVED");

    expect(repo.findOwnedReviewById).toHaveBeenCalledWith("v1", "r1");
    expect(repo.updateReviewStatus).toHaveBeenCalledWith("v1", "APPROVED");
  });

  it("creates a review for a completed order", async () => {
    repo.findOrderForReview.mockResolvedValue(completedOrder);
    repo.createReview.mockResolvedValue({ id: "v1", status: "PENDING" });

    await service.createOrderReview("o1", { rating: 5, comment: "Great" });

    expect(repo.createReview).toHaveBeenCalledWith({
      rating: 5,
      comment: "Great",
      restaurantId: "r1",
      customerName: "Sam",
      orderId: "o1",
    });
  });

  it("rejects a review for an order that is not completed", async () => {
    repo.findOrderForReview.mockResolvedValue({
      ...completedOrder,
      status: "PENDING",
    });

    await expect(
      service.createOrderReview("o1", { rating: 5 }),
    ).rejects.toMatchObject({ statusCode: 409 });
    expect(repo.createReview).not.toHaveBeenCalled();
  });

  it("rejects a second review for the same order", async () => {
    repo.findOrderForReview.mockResolvedValue({
      ...completedOrder,
      review: { id: "v1" },
    });

    await expect(
      service.createOrderReview("o1", { rating: 4 }),
    ).rejects.toMatchObject({ statusCode: 409 });
    expect(repo.createReview).not.toHaveBeenCalled();
  });

  it("maps a database unique violation to 409", async () => {
    repo.findOrderForReview.mockResolvedValue(completedOrder);
    repo.createReview.mockRejectedValue({ code: "P2002" });

    await expect(
      service.createOrderReview("o1", { rating: 4 }),
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it("throws 404 for an unknown order", async () => {
    repo.findOrderForReview.mockResolvedValue(null);

    await expect(
      service.createOrderReview("nope", { rating: 4 }),
    ).rejects.toMatchObject({ statusCode: 404 });
    await expect(service.getOrderReview("nope")).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it("reports canReview only for completed orders", async () => {
    repo.findOrderForReview.mockResolvedValueOnce(completedOrder);
    await expect(service.getOrderReview("o1")).resolves.toEqual({
      canReview: true,
      review: null,
    });

    repo.findOrderForReview.mockResolvedValueOnce({
      ...completedOrder,
      status: "READY",
    });
    await expect(service.getOrderReview("o1")).resolves.toMatchObject({
      canReview: false,
    });
  });
});