import { db } from "../../config/database/index.js";
import type { AdminUserList, ListUsersQuery } from "./userTypes.js";

export const findUsers = async ({
  search,
  role,
  limit,
  offset,
}: ListUsersQuery): Promise<AdminUserList> => {
  const where = {
    ...(role ? { role } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    db.user.findMany({
      where,
      orderBy: [{ name: "asc" }, { id: "asc" }],
      skip: offset,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        _count: {
          select: { orders: true, reservations: true, taxiRequests: true },
        },
      },
    }),
    db.user.count({ where }),
  ]);

  return {
    users: rows.map(({ _count, ...user }) => ({
      ...user,
      orders: _count.orders,
      reservations: _count.reservations,
      taxiRequests: _count.taxiRequests,
    })),
    total,
  };
};