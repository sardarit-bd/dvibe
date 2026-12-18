import * as yup from "yup";
import AppError from "../../shared/utils/AppError.js";
import { MODERATION_STATUSES, REVIEW_STATUSES } from "./reviewTypes.js";
import type { ListReviewsQuery } from "./reviewTypes.js";

const emptyToNull = (value: unknown) => (value === "" ? null : value);

export const createReviewSchema = yup.object({
  customerName: yup
    .string()
    .trim()
    .max(100, "Name is too long")
    .required("Name is required"),
  rating: yup
    .number()
    .typeError("Rating must be a number")
    .integer("Rating must be an integer")
    .min(1, "Rating must be at least 1")
    .max(5, "Rating cannot exceed 5")
    .required("Rating is required"),
  comment: yup
    .string()
    .trim()
    .max(1000, "Comment is too long")
    .nullable()
    .transform(emptyToNull),
});

export const updateReviewStatusSchema = yup.object({
  status: yup
    .string()
    .oneOf([...MODERATION_STATUSES], "Invalid status")
    .required("Status is required"),
});

const pagingFields = {
  page: yup
    .number()
    .typeError("Page must be a number")
    .integer("Page must be an integer")
    .min(1, "Page must be at least 1")
    .default(1),
  limit: yup
    .number()
    .typeError("Limit must be a number")
    .integer("Limit must be an integer")
    .min(1, "Limit must be at least 1")
    .max(100, "Limit cannot exceed 100")
    .default(20),
};

const publicQuerySchema = yup.object(pagingFields);

const partnerQuerySchema = yup.object({
  ...pagingFields,
  status: yup.string().oneOf([...REVIEW_STATUSES], "Invalid status"),
});

const parseQuery = async <T>(
  schema: yup.AnySchema,
  query: unknown,
): Promise<T> => {
  try {
    return (await schema.validate(query, {
      abortEarly: false,
      stripUnknown: true,
    })) as T;
  } catch (error: unknown) {
    if (error instanceof yup.ValidationError) {
      throw new AppError(error.errors.join(", "), 400);
    }

    throw error;
  }
};

export const parsePublicReviewsQuery = (query: unknown) =>
  parseQuery<Pick<ListReviewsQuery, "page" | "limit">>(publicQuerySchema, query);

export const parseListReviewsQuery = (query: unknown) =>
  parseQuery<ListReviewsQuery>(partnerQuerySchema, query);