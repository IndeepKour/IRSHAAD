import http from "http";

import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/database.js";
import { attachChatServer } from "./ws/chat.js";

async function startServer() {
  await connectDB();

  const server = http.createServer(app);

  attachChatServer(server);

  server.listen(env.PORT, () => {
    console.log(`🚀 API running on http://localhost:${env.PORT}`);
    console.log(`💬 WebSocket chat on ws://localhost:${env.PORT}/ws`);
  });
}

startServer();