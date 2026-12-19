import { Request, Response, NextFunction } from "express";
import * as reviewService from "./reviewService.js";
import {
  parseListReviewsQuery,
  parsePublicReviewsQuery,
} from "./reviewValidators.js";
import sendResponse from "../../shared/utils/response.js";

type AuthedRequest = Request & { user: { id: string; role: string } };

export const getPublicReviews = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = await parsePublicReviewsQuery(req.query);
    const result = await reviewService.getPublicReviews(
      req.params.id as string,
      query,
    );
    sendResponse(res, 200, true, "Reviews fetched successfully", result);
  } catch (error) {
    next(error);
  }
};

export const createOrderReview = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const review = await reviewService.createOrderReview(
      req.params.id as string,
      req.body,
    );
    sendResponse(res, 201, true, "Review submitted successfully", review);
  } catch (error) {
    next(error);
  }
};

export const getOrderReview = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await reviewService.getOrderReview(req.params.id as string);
    sendResponse(res, 200, true, "Order review fetched successfully", result);
  } catch (error) {
    next(error);
  }
};

export const getPartnerReviews = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = await parseListReviewsQuery(req.query);
    const result = await reviewService.getPartnerReviews(
      (req as AuthedRequest).user.id,
      query,
    );
    sendResponse(res, 200, true, "Reviews fetched successfully", result);
  } catch (error) {
    next(error);
  }
};

export const updateReviewStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const review = await reviewService.updateReviewStatus(
      (req as AuthedRequest).user.id,
      req.params.id as string,
      req.body.status,
    );
    sendResponse(res, 200, true, "Review status updated successfully", review);
  } catch (error) {
    next(error);
  }
};