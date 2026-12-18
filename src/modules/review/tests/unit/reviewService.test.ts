import { describe, it, expect, beforeEach, jest } from "@jest/globals";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyAsyncFn = (...args: any[]) => Promise<any>;
const mockFn = () => jest.fn<AnyAsyncFn>();

const repo = {
  findPublicRestaurant: mockFn(),
  findOwnerRestaurantId: mockFn(),
  createReview: mockFn(),
  findApprovedReviews: mockFn(),
  getApprovedSummary: mockFn(),
  findRestaurantReviews: mockFn(),
  findOwnedReviewById: mockFn(),
  updateReviewStatus: mockFn(),
};

jest.unstable_mockModule("../../reviewRepository.js", () => ({ ...repo }));

const service = await import("../../reviewService.js");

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
    await expect(
      service.createReview("nope", { customerName: "Sam", rating: 5 }),
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it("creates a review for the restaurant", async () => {
    repo.createReview.mockResolvedValue({ id: "v1", status: "PENDING" });

    await service.createReview("r1", {
      customerName: "Sam",
      rating: 5,
      comment: "Great",
    });

    expect(repo.createReview).toHaveBeenCalledWith({
      customerName: "Sam",
      rating: 5,
      comment: "Great",
      restaurantId: "r1",
    });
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

  it("throws 404 when moderating another restaurant's review", async () => {
    repo.findOwnedReviewById.mockResolvedValue(null);

    await expect(
      service.updateReviewStatus("u1", "other", "HIDDEN"),
    ).rejects.toMatchObject({ statusCode: 404, message: "Review not found" });
    expect(repo.updateReviewStatus).not.toHaveBeenCalled();
  });
});