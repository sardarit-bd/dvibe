import AppError from "../../shared/utils/AppError.js";
import * as reviewRepository from "./reviewRepository.js";
import type {
  CreateOrderReviewInput,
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

const isUniqueViolation = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code?: string }).code === "P2002";

const getOrder = async (id: string) => {
  const order = await reviewRepository.findOrderForReview(id);

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  return order;
};

export const getOrderReview = async (id: string) => {
  const order = await getOrder(id);

  return { canReview: order.status === "COMPLETED", review: order.review };
};

export const createOrderReview = async (
  id: string,
  input: CreateOrderReviewInput,
): Promise<Review> => {
  const order = await getOrder(id);

  if (order.status !== "COMPLETED") {
    throw new AppError("An order can be reviewed once it is completed", 409);
  }

  if (order.review) {
    throw new AppError("This order has already been reviewed", 409);
  }

  try {
    return await reviewRepository.createReview({
      ...input,
      restaurantId: order.restaurantId,
      customerName: order.customerName,
      orderId: order.id,
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new AppError("This order has already been reviewed", 409);
    }

    throw error;
  }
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
