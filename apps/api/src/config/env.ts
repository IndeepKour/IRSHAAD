import dotenv from "dotenv";

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET;

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI is not set in the environment");
  process.exit(1);
}

if (!JWT_SECRET || JWT_SECRET.length < 16) {
  console.error("❌ JWT_SECRET must be set and be at least 16 characters long");
  process.exit(1);
}

export const env = {
  PORT,
  MONGODB_URI,
  JWT_SECRET,
};