import mongoose from "mongoose";
import bcrypt from "bcrypt";

import { env } from "../config/env.js";
import User from "../modules/user/user.model.js";

/**
 * The project no longer seeds fake poems, invented like counts, demo poets or
 * starter groups — those made the site look like it was showing hard-coded
 * content. This script now only makes sure the primary account exists so you
 * can still sign in on a fresh database.
 *
 * Safe to run repeatedly: it creates nothing if the account already exists.
 */

const PRIMARY_ACCOUNT = {
  name: "Irshaad",
  username: "irshaad",
  email: "irshaad@example.com",
  bio: "Where feelings find their words.",
  moodPreference: "love",
} as const;

async function seed() {
  await mongoose.connect(env.MONGODB_URI);
  console.log("✅ Connected to MongoDB");

  const existing = await User.findOne({
    username: PRIMARY_ACCOUNT.username,
  });

  if (existing) {
    console.log("✓ Primary account already exists — nothing to seed.");
  } else {
    const password = process.env.SEED_PASSWORD || "Irshaad@123";
    const passwordHash = await bcrypt.hash(password, 10);

    await User.create({
      ...PRIMARY_ACCOUNT,
      password: passwordHash,
      avatar: null,
      role: "user",
    });

    console.log("✓ Created primary account: irshaad@example.com");
    console.log("   Password:", password);
  }

  console.log("   No demo posts, likes, poets or groups are created.");

  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error("❌ Seed failed:", error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
