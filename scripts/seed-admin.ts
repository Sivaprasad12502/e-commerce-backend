import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../src/config/database.js";
import { User } from "../src/modules/users/user.model.js";
import { hashPassword } from "../src/common/utils/password.js";
import { env } from "../src/config/env.js";

async function seedAdmin(): Promise<void> {
  await connectDatabase();

  const email = env.ADMIN_EMAIL;
  const existingAdmin = await User.findOne({
    email,
  });

  if (existingAdmin) {
    console.log("Admin already exists");
    await mongoose.disconnect();
    return;
  }

  const password = await hashPassword(env.ADMIN_PASSWORD);

  await User.create({
    name: "System Admin",
    email,
    password,
    role: "admin",
    isActive: true,
  });

  console.log("✅ Admin user created");

  await mongoose.disconnect();
}

seedAdmin().catch(async (error) => {
  console.error("❌ Failed to seed admin", error);

  await mongoose.disconnect();

  process.exit(1);
});
