import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "../../src/config/database/index.js";

type SeedUser = {
  name: string;
  email: string;
  password: string;
  role: "ADMIN" | "RESTAURANT_OWNER";
};

const requiredEnv = (key: string): string => {
  const value = process.env[key]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
};

const users: SeedUser[] = [
  {
    name: requiredEnv("ADMIN_NAME"),
    email: requiredEnv("ADMIN_EMAIL").toLowerCase(),
    password: requiredEnv("ADMIN_PASSWORD"),
    role: "ADMIN",
  },
  {
    name: requiredEnv("PARTNER_NAME"),
    email: requiredEnv("PARTNER_EMAIL").toLowerCase(),
    password: requiredEnv("PARTNER_PASSWORD"),
    role: "RESTAURANT_OWNER",
  },
];

const main = async () => {
  for (const user of users) {
    if (user.password.length < 12) {
      throw new Error(`${user.role} password must be at least 12 characters`);
    }

    const existing = await db.user.findUnique({
      where: { email: user.email },
      select: { id: true, role: true },
    });

    if (existing) {
      console.log(
        `SKIPPED: ${user.email} already exists with role ${existing.role}`,
      );
      continue;
    }

    const hashedPassword = await bcrypt.hash(user.password, 10);

    await db.user.create({
      data: {
        name: user.name,
        email: user.email,
        password: hashedPassword,
        role: user.role,
      },
    });

    console.log(`CREATED: ${user.email} (${user.role})`);
  }
};

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
