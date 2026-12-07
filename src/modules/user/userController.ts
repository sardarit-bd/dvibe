import { Request, Response, NextFunction } from "express";
import * as userService from "./userService.js";
import { parseListUsersQuery } from "./userValidators.js";
import sendResponse from "../../shared/utils/response.js";

export const getUsers = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = await parseListUsersQuery(req.query);
    const users = await userService.getUsers(query);
    sendResponse(res, 200, true, "Users fetched successfully", users);
  } catch (error) {
    next(error);
  }
};