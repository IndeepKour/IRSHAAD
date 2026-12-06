import type { Server as HttpServer } from "http";
import { WebSocket, WebSocketServer } from "ws";
import jwt, { JwtPayload } from "jsonwebtoken";
import mongoose from "mongoose";

import { env } from "../config/env.js";
import Group from "../modules/group/group.model.js";
import GroupMessage from "../modules/group/groupMessage.model.js";

interface CustomJwtPayload extends JwtPayload {
  userId: string;
}

type ChatSocket = WebSocket & {
  userId: string;
  isAlive: boolean;
  groupIds: Set<string>;
};

type ClientMessage =
  | { type: "join"; groupId?: string }
  | { type: "leave"; groupId?: string }
  | {
      type: "message";
      groupId?: string;
      text?: string;
      imageUrl?: string | null;
    }
  | { type: "ping" };

const groupRooms = new Map<string, Set<ChatSocket>>();
const allSockets = new Set<ChatSocket>();

function send(socket: WebSocket, payload: unknown) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
}

function addToRoom(socket: ChatSocket, groupId: string) {
  let room = groupRooms.get(groupId);

  if (!room) {
    room = new Set();
    groupRooms.set(groupId, room);
  }

  room.add(socket);
  socket.groupIds.add(groupId);
}

function removeFromRoom(socket: ChatSocket, groupId: string) {
  const room = groupRooms.get(groupId);

  if (!room) return;

  room.delete(socket);

  if (room.size === 0) {
    groupRooms.delete(groupId);
  }

  socket.groupIds.delete(groupId);
}

async function isMember(groupId: string, userId: string) {
  if (!mongoose.isValidObjectId(groupId)) return false;

  return Boolean(
    await Group.exists({
      _id: groupId,
      members: userId,
    })
  );
}

/** Broadcast a payload to everyone currently inside a group room. */
export function broadcastToGroup(groupId: string, payload: unknown) {
  const room = groupRooms.get(groupId);

  if (!room) return;

  for (const socket of room) {
    send(socket, payload);
  }
}

/** Broadcast a payload to every connected, authenticated socket. */
export function broadcastToAll(payload: unknown) {
  for (const socket of allSockets) {
    send(socket, payload);
  }
}

export function attachChatServer(server: HttpServer) {
  const wss = new WebSocketServer({ server, path: "/ws" });

  const heartbeat = setInterval(() => {
    for (const socket of allSockets) {
      if (!socket.isAlive) {
        socket.terminate();
        continue;
      }

      socket.isAlive = false;
      socket.ping();
    }
  }, 30_000);

  wss.on("connection", (rawSocket, request) => {
    const socket = rawSocket as ChatSocket;

    socket.isAlive = true;
    socket.groupIds = new Set();

    const url = new URL(
      request.url ?? "/ws",
      `http://${request.headers.host ?? "localhost"}`
    );

    const token = url.searchParams.get("token") ?? "";

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as CustomJwtPayload;

      if (!decoded.userId || !mongoose.isValidObjectId(decoded.userId)) {
        throw new Error("Invalid user");
      }

      socket.userId = decoded.userId;
    } catch {
      socket.close(4401, "Unauthorized");
      return;
    }

    allSockets.add(socket);
    send(socket, { type: "ready" });

    socket.on("pong", () => {
      socket.isAlive = true;
    });

    socket.on("message", async (raw) => {
      let payload: ClientMessage;

      try {
        payload = JSON.parse(raw.toString()) as ClientMessage;
      } catch {
        send(socket, { type: "error", message: "Invalid message format" });
        return;
      }

      if (payload.type === "ping") {
        send(socket, { type: "pong" });
        return;
      }

      const groupId = payload.groupId;

      if (!groupId || !mongoose.isValidObjectId(groupId)) {
        send(socket, { type: "error", message: "Invalid group" });
        return;
      }

      if (payload.type === "join") {
        if (!(await isMember(groupId, socket.userId))) {
          send(socket, {
            type: "error",
            message: "Join this group before opening its chat",
          });
          return;
        }

        addToRoom(socket, groupId);
        send(socket, { type: "joined", groupId });
        return;
      }

      if (payload.type === "leave") {
        removeFromRoom(socket, groupId);
        return;
      }

      if (payload.type !== "message") return;

      try {
        if (!(await isMember(groupId, socket.userId))) {
          send(socket, {
            type: "error",
            message: "You are not a member of this group",
          });
          return;
        }

        const text = typeof payload.text === "string" ? payload.text.trim() : "";
        const imageUrl =
          typeof payload.imageUrl === "string" ? payload.imageUrl.trim() : "";

        if (!text && !imageUrl) {
          send(socket, { type: "error", message: "Message is empty" });
          return;
        }

        if (text.length > 2000 || imageUrl.length > 2000) {
          send(socket, { type: "error", message: "Message is too long" });
          return;
        }

        const message = await GroupMessage.create({
          group: groupId,
          sender: socket.userId,
          text,
          imageUrl: imageUrl || null,
        });

        await Group.updateOne(
          { _id: groupId },
          { $set: { updatedAt: new Date() } }
        );
        await message.populate("sender", "name username avatar");

        // A verified member should always receive their own broadcast,
        // even if their `join` frame has not arrived yet.
        addToRoom(socket, groupId);

        broadcastToGroup(groupId, {
          type: "message",
          groupId,
          message,
        });
      } catch (error) {
        console.error("WebSocket message error:", error);
        send(socket, {
          type: "error",
          message: "Could not send your message",
        });
      }
    });

    socket.on("close", () => {
      allSockets.delete(socket);

      for (const groupId of socket.groupIds) {
        removeFromRoom(socket, groupId);
      }
    });

    socket.on("error", () => {
      allSockets.delete(socket);
    });
  });

  wss.on("close", () => {
    clearInterval(heartbeat);
  });

  console.log("🔌 WebSocket chat ready at /ws");

  return wss;
}
