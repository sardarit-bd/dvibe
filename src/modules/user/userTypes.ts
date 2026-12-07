export type UserRole = "user" | "solver" | "RESTAURANT_OWNER" | "ADMIN";

export interface AdminUserInfo {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  orders: number;
  reservations: number;
  taxiRequests: number;
}

export interface AdminUserList {
  users: AdminUserInfo[];
  total: number;
}

export interface ListUsersQuery {
  search?: string | undefined;
  role?: UserRole | undefined;
  limit: number;
  offset: number;
}