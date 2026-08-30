import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/database.js";

async function startServer() {
  await connectDB();

  app.listen(env.PORT, () => {
    console.log(`🚀 API running on http://localhost:${env.PORT}`);
  });
}

startServer();