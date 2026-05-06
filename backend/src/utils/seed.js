import bcrypt from "bcryptjs";
import { User } from "../models/User.js";

export async function seedDemoUsers() {
  const adminHash = await bcrypt.hash("Admin@123", 10);
  const userHash = await bcrypt.hash("User@123", 10);

  // Idempotent seed: safe on restarts and in parallel boots
  await Promise.all([
    User.updateOne(
      { email: "admin@demo.com" },
      {
        $setOnInsert: {
          name: "Demo Admin",
          email: "admin@demo.com",
          passwordHash: adminHash,
          role: "admin",
          department: "Asset Management",
        },
      },
      { upsert: true }
    ),
    User.updateOne(
      { email: "user@demo.com" },
      {
        $setOnInsert: {
          name: "Demo User",
          email: "user@demo.com",
          passwordHash: userHash,
          role: "user",
          department: "Computer Science",
        },
      },
      { upsert: true }
    ),
  ]);
}

