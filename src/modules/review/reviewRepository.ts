import { db } from "../../config/database/index.js";
import type {
  CreateReviewData,
  ListReviewsQuery,
  OrderForReview,
  PublicReview,
  Review,
  ReviewStatus,
  ReviewSummary,
} from "./reviewTypes.js";

const publicSelect = {
  id: true,
  customerName: true,
  rating: true,
  comment: true,
  createdAt: true,
} as const;

export const findPublicRestaurant = async (
  id: string,
): Promise<{ id: string } | null> => {
  return db.restaurant.findFirst({
    where: { id, status: { in: ["OPEN", "CLOSED"] } },
    select: { id: true },
  });
};

export const findOwnerRestaurantId = async (
  ownerId: string,
): Promise<{ id: string } | null> => {
  return db.restaurant.findUnique({
    where: { ownerId },
    select: { id: true },
  });
};

export const createReview = async (data: CreateReviewData): Promise<Review> => {
  return db.review.create({
    data: {
      restaurantId: data.restaurantId,
      orderId: data.orderId,
      customerName: data.customerName,
      rating: data.rating,
      comment: data.comment ?? null,
    },
  });
};
export const findOrderForReview = async (
  id: string,
): Promise<OrderForReview | null> => {
  return db.order.findUnique({
    where: { id },
    select: {
      id: true,
      restaurantId: true,
      customerName: true,
      status: true,
      review: {
        select: { id: true, rating: true, comment: true, status: true },
      },
    },
  });
};
export const findApprovedReviews = async (
  restaurantId: string,
  page: number,
  limit: number,
): Promise<{ reviews: PublicReview[]; total: number }> => {
  const where = { restaurantId, status: "APPROVED" as const };

  const [reviews, total] = await Promise.all([
    db.review.findMany({
      where,
      select: publicSelect,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.review.count({ where }),
  ]);

  return { reviews, total };
};

export const getApprovedSummary = async (
  restaurantId: string,
): Promise<ReviewSummary> => {
  const result = await db.review.aggregate({
    where: { restaurantId, status: "APPROVED" },
    _avg: { rating: true },
    _count: { _all: true },
  });

  return {
    average: result._avg.rating ?? 0,
    count: result._count._all,
  };
};

export const findRestaurantReviews = async (
  restaurantId: string,
  query: ListReviewsQuery,
): Promise<{ reviews: Review[]; total: number }> => {
  const where = {
    restaurantId,
    ...(query.status ? { status: query.status } : {}),
  };

  const [reviews, total] = await Promise.all([
    db.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    db.review.count({ where }),
  ]);

  return { reviews, total };
};

export const findOwnedReviewById = async (
  id: string,
  restaurantId: string,
): Promise<Review | null> => {
  return db.review.findFirst({ where: { id, restaurantId } });
};

export const updateReviewStatus = async (
  id: string,
  status: ReviewStatus,
): Promise<Review> => {
  return db.review.update({ where: { id }, data: { status } });
};
