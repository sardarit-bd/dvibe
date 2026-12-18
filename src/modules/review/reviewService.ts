import AppError from "../../shared/utils/AppError.js";
import * as reviewRepository from "./reviewRepository.js";
import type {
  CreateReviewInput,
  ListReviewsQuery,
  ModerationStatus,
  Pagination,
  PublicReview,
  Review,
  ReviewSummary,
} from "./reviewTypes.js";

const toPagination = (
  page: number,
  limit: number,
  total: number,
): Pagination => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});

const roundAverage = (value: number): number => Math.round(value * 10) / 10;

const getPublicRestaurantId = async (id: string): Promise<string> => {
  const restaurant = await reviewRepository.findPublicRestaurant(id);

  if (!restaurant) {
    throw new AppError("Restaurant not found", 404);
  }

  return restaurant.id;
};

const getOwnerRestaurantId = async (ownerId: string): Promise<string> => {
  const restaurant = await reviewRepository.findOwnerRestaurantId(ownerId);

  if (!restaurant) {
    throw new AppError("Restaurant not found", 404);
  }

  return restaurant.id;
};

export const getPublicReviews = async (
  id: string,
  query: Pick<ListReviewsQuery, "page" | "limit">,
): Promise<{
  summary: ReviewSummary;
  reviews: PublicReview[];
  pagination: Pagination;
}> => {
  const restaurantId = await getPublicRestaurantId(id);

  const [{ reviews, total }, summary] = await Promise.all([
    reviewRepository.findApprovedReviews(restaurantId, query.page, query.limit),
    reviewRepository.getApprovedSummary(restaurantId),
  ]);

  return {
    summary: { ...summary, average: roundAverage(summary.average) },
    reviews,
    pagination: toPagination(query.page, query.limit, total),
  };
};

export const createReview = async (
  id: string,
  input: CreateReviewInput,
): Promise<Review> => {
  const restaurantId = await getPublicRestaurantId(id);

  return reviewRepository.createReview({ ...input, restaurantId });
};

export const getPartnerReviews = async (
  ownerId: string,
  query: ListReviewsQuery,
): Promise<{ reviews: Review[]; pagination: Pagination }> => {
  const restaurantId = await getOwnerRestaurantId(ownerId);
  const { reviews, total } = await reviewRepository.findRestaurantReviews(
    restaurantId,
    query,
  );

  return {
    reviews,
    pagination: toPagination(query.page, query.limit, total),
  };
};

export const updateReviewStatus = async (
  ownerId: string,
  id: string,
  status: ModerationStatus,
): Promise<Review> => {
  const restaurantId = await getOwnerRestaurantId(ownerId);
  const review = await reviewRepository.findOwnedReviewById(id, restaurantId);

  if (!review) {
    throw new AppError("Review not found", 404);
  }

  return reviewRepository.updateReviewStatus(id, status);
};