import { Request, Response } from "express";
import mongoose from "mongoose";
import crypto from "crypto";
import path from "path";
import { promises as fs } from "fs";

import Group from "./group.model.js";
import GroupMessage from "./groupMessage.model.js";
import { UPLOADS_DIR } from "../../config/uploads.js";
import { broadcastToAll, broadcastToGroup } from "../../ws/chat.js";

const MEMBER_SELECT = "name username avatar";

interface PublicMember {
  _id: string;
  name: string;
  username: string;
  avatar?: string | null;
}

interface GroupView {
  _id: string;
  name: string;
  description: string;
  owner: PublicMember;
  members: PublicMember[];
  createdAt: Date;
  updatedAt: Date;
  memberCount: number;
  isMember: boolean;
  lastMessage?: {
    _id: string;
    text: string;
    imageUrl?: string | null;
    sender?: PublicMember;
    createdAt: Date;
  } | null;
}

function isMember(group: { members: unknown[] }, userId: string) {
  return group.members.some((member) => {
    const id =
      typeof member === "object" && member !== null && "_id" in member
        ? (member as { _id: unknown })._id
        : member;

    return String(id) === userId;
  });
}

async function lastMessageFor(groupId: string) {
  return GroupMessage.findOne({ group: groupId })
    .sort({ createdAt: -1 })
    .populate("sender", MEMBER_SELECT)
    .lean();
}

function viewGroup(
  group: unknown,
  userId: string,
  lastMessage: unknown = null
): GroupView {
  const raw = group as GroupView;

  return {
    ...raw,
    memberCount: raw.members?.length ?? 0,
    isMember: raw.members ? isMember(raw, userId) : false,
    lastMessage: (lastMessage as GroupView["lastMessage"]) ?? null,
  };
}

async function loadMembership(groupId: string, userId: string) {
  if (!mongoose.isValidObjectId(groupId)) return null;

  return Group.findOne({ _id: groupId, members: userId });
}

// GET /api/v1/groups — every group, newest activity first
export async function getGroups(req: Request, res: Response) {
  try {
    const groups = (await Group.find()
      .populate("owner", MEMBER_SELECT)
      .populate("members", MEMBER_SELECT)
      .sort({ updatedAt: -1 })
      .lean()) as unknown as GroupView[];

    const data = await Promise.all(
      groups.map(async (group) => {
        const last = await lastMessageFor(String(group._id));

        return viewGroup(group, req.userId as string, last);
      })
    );

    return res.status(200).json({
      success: true,
      groups: data,
    });
  } catch (error) {
    console.error("Get Groups Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not load groups",
    });
  }
}

// POST /api/v1/groups — create a group and join it automatically
export async function createGroup(req: Request, res: Response) {
  try {
    const { name, description } = req.body;
    const userId = req.userId as string;

    const group = await Group.create({
      name,
      description,
      owner: userId,
      members: [userId],
    });

    await group.populate("owner", MEMBER_SELECT);
    await group.populate("members", MEMBER_SELECT);

    broadcastToAll({ type: "groups:changed" });

    return res.status(201).json({
      success: true,
      message: "Group created",
      group: viewGroup(group.toObject(), userId),
    });
  } catch (error) {
    console.error("Create Group Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not create the group",
    });
  }
}

// POST /api/v1/groups/:id/join
export async function joinGroup(req: Request, res: Response) {
  try {
    const groupId = req.params.id as string;

    if (!mongoose.isValidObjectId(groupId)) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    const group = await Group.findByIdAndUpdate(
      groupId,
      { $addToSet: { members: req.userId } },
      { new: true }
    )
      .populate("owner", MEMBER_SELECT)
      .populate("members", MEMBER_SELECT);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    broadcastToAll({ type: "groups:changed" });

    return res.status(200).json({
      success: true,
      group: viewGroup(group.toObject(), req.userId as string),
    });
  } catch (error) {
    console.error("Join Group Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not join the group",
    });
  }
}

// POST /api/v1/groups/:id/leave
export async function leaveGroup(req: Request, res: Response) {
  try {
    const groupId = req.params.id as string;

    if (!mongoose.isValidObjectId(groupId)) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    if (String(group.owner) === req.userId) {
      return res.status(400).json({
        success: false,
        message: "The owner cannot leave. Delete the group instead.",
      });
    }

    await Group.updateOne(
      { _id: groupId },
      { $pull: { members: req.userId } }
    );

    broadcastToAll({ type: "groups:changed" });

    return res.status(200).json({
      success: true,
      message: "You left the group",
    });
  } catch (error) {
    console.error("Leave Group Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not leave the group",
    });
  }
}

// DELETE /api/v1/groups/:id — owner only, removes the group and its history
export async function deleteGroup(req: Request, res: Response) {
  try {
    const groupId = req.params.id as string;

    if (!mongoose.isValidObjectId(groupId)) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    if (String(group.owner) !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Only the owner can delete this group",
      });
    }

    await GroupMessage.deleteMany({ group: groupId });
    await group.deleteOne();

    broadcastToAll({ type: "groups:changed" });

    return res.status(200).json({
      success: true,
      message: "Group deleted",
    });
  } catch (error) {
    console.error("Delete Group Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not delete the group",
    });
  }
}

// GET /api/v1/groups/:id/messages?before=<ISO date>&limit=50
export async function getMessages(req: Request, res: Response) {
  try {
    const groupId = req.params.id as string;
    const userId = req.userId as string;

    const group = await loadMembership(groupId, userId);

    if (!group) {
      const exists = mongoose.isValidObjectId(groupId)
        ? await Group.exists({ _id: groupId })
        : false;

      return res.status(exists ? 403 : 404).json({
        success: false,
        message: exists
          ? "Join this group before opening its chat"
          : "Group not found",
      });
    }

    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 50)
    );

    const filter: Record<string, unknown> = { group: groupId };
    const before = String(req.query.before || "");

    if (before) {
      const beforeDate = new Date(before);

      if (!Number.isNaN(beforeDate.getTime())) {
        filter.createdAt = { $lt: beforeDate };
      }
    }

    const messages = await GroupMessage.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("sender", MEMBER_SELECT)
      .lean();

    messages.reverse();

    return res.status(200).json({
      success: true,
      messages,
      hasMore: messages.length === limit,
    });
  } catch (error) {
    console.error("Get Messages Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not load messages",
    });
  }
}

// POST /api/v1/groups/:id/messages — REST fallback for sending a message
export async function sendMessage(req: Request, res: Response) {
  try {
    const groupId = req.params.id as string;
    const userId = req.userId as string;

    const group = await loadMembership(groupId, userId);

    if (!group) {
      return res.status(403).json({
        success: false,
        message: "Join this group before sending messages",
      });
    }

    const { text = "", imageUrl = null } = req.body;

    const message = await GroupMessage.create({
      group: groupId,
      sender: userId,
      text,
      imageUrl: imageUrl || null,
    });

    await message.populate("sender", MEMBER_SELECT);
    await Group.updateOne({ _id: groupId }, { $set: { updatedAt: new Date() } });

    broadcastToGroup(String(groupId), {
      type: "message",
      groupId,
      message,
    });

    return res.status(201).json({
      success: true,
      message,
    });
  } catch (error) {
    console.error("Send Message Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not send the message",
    });
  }
}

const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

// POST /api/v1/groups/upload — accepts a base64 data URL and stores a file
export async function uploadImage(req: Request, res: Response) {
  try {
    const { image } = req.body as { image: string };

    const match = /^data:(image\/[a-z+.-]+);base64,([A-Za-z0-9+/=\s]+)$/i.exec(
      image
    );

    if (!match) {
      return res.status(400).json({
        success: false,
        message: "Please choose a valid image",
      });
    }

    const mime = match[1].toLowerCase();
    const extension = IMAGE_TYPES[mime];

    if (!extension) {
      return res.status(400).json({
        success: false,
        message: "Only PNG, JPEG, WebP and GIF images are supported",
      });
    }

    const buffer = Buffer.from(match[2].replace(/\s/g, ""), "base64");

    if (buffer.length === 0) {
      return res.status(400).json({
        success: false,
        message: "The image is empty",
      });
    }

    if (buffer.length > 6 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: "Images must be smaller than 6 MB",
      });
    }

    const filename = `group-${Date.now()}-${crypto
      .randomBytes(8)
      .toString("hex")}.${extension}`;

    await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);

    return res.status(201).json({
      success: true,
      url: `/uploads/${filename}`,
    });
  } catch (error) {
    console.error("Upload Image Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not upload the image",
    });
  }
}
