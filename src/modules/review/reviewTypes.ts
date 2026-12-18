export const REVIEW_STATUSES = ["PENDING", "APPROVED", "HIDDEN"] as const;
export const MODERATION_STATUSES = ["APPROVED", "HIDDEN"] as const;

export type ReviewStatus = (typeof REVIEW_STATUSES)[number];
export type ModerationStatus = (typeof MODERATION_STATUSES)[number];

export interface Review {
  id: string;
  restaurantId: string;
  customerName: string;
  rating: number;
  comment: string | null;
  status: ReviewStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type PublicReview = Pick<
  Review,
  "id" | "customerName" | "rating" | "comment" | "createdAt"
>;

export interface CreateReviewInput {
  customerName: string;
  rating: number;
  comment?: string | null | undefined;
}

export interface CreateReviewData extends CreateReviewInput {
  restaurantId: string;
}

export interface ListReviewsQuery {
  status?: ReviewStatus | undefined;
  page: number;
  limit: number;
}

export interface ReviewSummary {
  average: number;
  count: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}