import { Request, Response } from "express";
import crypto from "crypto";
import path from "path";
import { promises as fs } from "fs";

import { UPLOADS_DIR } from "../../config/uploads.js";

const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

const MAX_IMAGE_BYTES = 6 * 1024 * 1024;

// POST /api/v1/media/upload — accepts an image data URL and stores a file
export async function uploadMedia(req: Request, res: Response) {
  try {
    const { image } = req.body as { image?: string };

    if (!image) {
      return res.status(400).json({
        success: false,
        message: "Please choose a valid image",
      });
    }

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

    if (buffer.length > MAX_IMAGE_BYTES) {
      return res.status(400).json({
        success: false,
        message: "Images must be smaller than 6 MB",
      });
    }

    const filename = `media-${Date.now()}-${crypto
      .randomBytes(8)
      .toString("hex")}.${extension}`;

    await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);

    return res.status(201).json({
      success: true,
      url: `/uploads/${filename}`,
    });
  } catch (error) {
    console.error("Upload Media Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not upload the image",
    });
  }
}
