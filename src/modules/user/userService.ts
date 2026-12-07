import * as userRepository from "./userRepository.js";
import type { AdminUserList, ListUsersQuery } from "./userTypes.js";

export const getUsers = async (query: ListUsersQuery): Promise<AdminUserList> =>
  userRepository.findUsers(query);