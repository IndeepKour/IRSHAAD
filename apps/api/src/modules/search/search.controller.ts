import { Request, Response } from "express";
import Post from "../post/post.model.js";
import UserModel from "../user/user.model.js";
import { escapeRegex } from "../../utils/escapeRegex.js";

const VALID_MOODS = [
  "sad",
  "happy",
  "love",
  "lonely",
  "motivational",
  "friendship",
  "life",
  "other",
];

export async function searchPosts(req: Request, res: Response) {
  try {
    const { author, mood } = req.query;

    const filter: Record<string, unknown> = {};

    // Search by author name or username
    if (author) {
      const searchText = author.toString().trim();

      if (!searchText) {
        return res.status(400).json({
          success: false,
          message: "Author search cannot be empty",
        });
      }

      const safeQuery = escapeRegex(searchText);

      const users = await UserModel.find({
        $or: [
          {
            name: {
              $regex: safeQuery,
              $options: "i",
            },
          },
          {
            username: {
              $regex: safeQuery,
              $options: "i",
            },
          },
        ],
      }).select("_id");

      const userIds = users.map((user) => user._id);

      filter.author = { $in: userIds };
    }

    // Search by mood
    if (mood) {
      const searchMood = mood.toString().trim().toLowerCase();

      if (!VALID_MOODS.includes(searchMood)) {
        return res.status(400).json({
          success: false,
          message: "Invalid mood",
        });
      }

      filter.mood = searchMood;
    }

    // At least one search parameter is required
    if (!author && !mood) {
      return res.status(400).json({
        success: false,
        message: "Please provide an author or mood to search",
      });
    }

    const posts = await Post.find(filter)
      .populate("author", "name username avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    console.error("Search Posts Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}