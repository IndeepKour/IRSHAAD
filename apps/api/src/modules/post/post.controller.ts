import { Request, Response } from "express";
import Post from "./post.model.js";
import Like from "../like/like.model.js";

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;
const VALID_MOODS: string[] = [
  "sad",
  "happy",
  "love",
  "lonely",
  "motivational",
  "friendship",
  "life",
  "other",
];

const VALID_TYPES: string[] = ["shayari", "quote", "poem"];

function parsePagination(query: Request["query"]) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Number(query.limit) || DEFAULT_PAGE_SIZE)
  );

  return { page, limit, skip: (page - 1) * limit };
}

/**
 * Adds `likedByMe` to every post. Guests always receive `false`, signed-in
 * users receive their real like state from the Like collection.
 */
export async function withLikedByMe<T extends { _id?: unknown }>(
  posts: T[],
  userId?: string
): Promise<Array<T & { likedByMe: boolean }>> {
  const likedIds = new Set<string>();

  if (userId && posts.length > 0) {
    const postIds = posts
      .map((post) => String(post._id))
      .filter((id) => id !== "undefined");

    const likes = await Like.find({
      user: userId,
      post: { $in: postIds },
    })
      .select("post")
      .lean();

    likes.forEach((like) => likedIds.add(String(like.post)));
  }

  return posts.map((post) => {
    const raw =
      typeof (post as { toObject?: () => T }).toObject === "function"
        ? (post as unknown as { toObject: () => T }).toObject()
        : post;

    return {
      ...raw,
      likedByMe: likedIds.has(String(post._id)),
    };
  });
}

export async function createPost(req: Request, res: Response) {
  try {
    const { title, content, mood, type, design, pages } = req.body;

    const postMood = mood || "other";

    const post = await Post.create({
      title,
      content,
      mood: postMood,
      type,
      design,
      pages: pages ?? [],
      author: req.userId,
    });

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: post,
    });
  } catch (error) {
    console.error("Create Post Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}

export async function getAllPosts(req: Request, res: Response) {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const filter: Record<string, unknown> = {};

    // Optional mood filter, e.g. /posts?mood=sad
    const mood = String(req.query.mood || "").trim().toLowerCase();

    if (mood && VALID_MOODS.includes(mood)) {
      filter.mood = mood;
    }

    // Optional type filter, e.g. /posts?type=shayari
    const type = String(req.query.type || "").trim().toLowerCase();

    if (type && VALID_TYPES.includes(type)) {
      filter.type = type;
    }

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate("author", "name username avatar")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Post.countDocuments(filter),
    ]);

    const data = await withLikedByMe(posts, req.userId);

    return res.status(200).json({
      success: true,
      count: data.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data,
    });
  } catch (error) {
    console.error("Get All Posts Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}

export async function getPostById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const post = await Post.findById(id).populate(
      "author",
      "name username avatar bio"
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const [data] = await withLikedByMe([post], req.userId);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}

export async function updatePost(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const { title, content, mood, type, design, pages } = req.body;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Check if logged-in user is the owner
    if (post.author.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this post",
      });
    }

    // Update only the fields that were provided
    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (mood !== undefined) post.mood = mood;
    if (type !== undefined) post.type = type;
    if (design !== undefined) post.design = design;
    if (pages !== undefined) post.pages = pages;

    await post.save();

    return res.status(200).json({
      success: true,
      message: "Post updated successfully",
      data: post,
    });
  } catch (error) {
    console.error("Update Post Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}

export async function deletePost(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (post.author.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this post",
      });
    }

    await Post.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("Delete Post Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}