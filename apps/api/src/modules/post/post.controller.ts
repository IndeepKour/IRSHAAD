import { Request, Response } from "express";
import Post from "./post.model.js";
import UserModel from "../user/user.model.js";

export async function createPost(req: Request, res: Response) {
  try {
    const {
      title,
      content,
      mood,
      type,
      design,
    } = req.body;

    const postMood = mood || "other";

    const post = await Post.create({
      title,
      content,
      mood: postMood,
      type,
      design,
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
    const posts = await Post.find()
      .populate("author", "name username avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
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

    return res.status(200).json({
      success: true,
      data: post,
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

    const {
      title,
      content,
      mood,
      type,
      design,
    } = req.body;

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