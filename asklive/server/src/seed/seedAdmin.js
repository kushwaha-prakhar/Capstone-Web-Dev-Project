import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import User from "../models/User.js";
import { connectDatabase } from "../config/db.js";

async function seedAdmin() {
  await connectDatabase();

  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
  }
  if (password.length < 8 || password.length > 72) {
    throw new Error("ADMIN_PASSWORD must be between 8 and 72 characters");
  }

  let user = await User.findOne({ email });

  if (!user) {
    const passwordHash = await bcrypt.hash(password, 12);
    user = await User.create({
      name: "Administrator",
      email,
      passwordHash,
      role: "admin",
    });
    console.log(`Created admin account: ${email}`);
  } else {
    if (user.role !== "admin") {
      user.role = "admin";
      await user.save();
      console.log(`Updated existing account to admin: ${email}`);
    } else {
      console.log(`Admin account already exists: ${email}`);
    }
  }
}

seedAdmin()
  .catch((error) => {
    console.error("Unable to seed admin:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
