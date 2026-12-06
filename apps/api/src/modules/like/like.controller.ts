import { Request, Response } from "express";
import Like from "./like.model.js";
import Post from "../post/post.model.js";

export async function likePost(
  req: Request<{ id: string }>,
  res: Response
) {
  try {
    const { id } = req.params;

    // Check if post exists
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Check if user already liked the post
    const existingLike = await Like.findOne({
      user: req.userId,
      post: id,
    });

    if (existingLike) {
      return res.status(400).json({
        success: false,
        message: "Post already liked",
      });
    }

    await Like.create({
      user: req.userId,
      post: id,
    });

    // Atomically increment the like counter
    const updatedPost = await Post.findByIdAndUpdate(
      id,
      { $inc: { likes: 1 } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Post liked successfully",
      likes: updatedPost?.likes ?? post.likes + 1,
    });
  } catch (error) {
    console.error("Like Post Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}

export async function unlikePost(
  req: Request<{ id: string }>,
  res: Response
) {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const existingLike = await Like.findOne({
      user: req.userId,
      post: id,
    });

    if (!existingLike) {
      return res.status(400).json({
        success: false,
        message: "Post is not liked yet",
      });
    }

    await Like.findByIdAndDelete(existingLike._id);

    // Atomically decrement (never below zero)
    const updatedPost = await Post.findByIdAndUpdate(
      id,
      { $inc: { likes: -1 } },
      { new: true }
    );

    const finalLikes = Math.max(0, updatedPost?.likes ?? post.likes - 1);

    if (updatedPost && updatedPost.likes !== finalLikes) {
      updatedPost.likes = finalLikes;
      await updatedPost.save();
    }

    return res.status(200).json({
      success: true,
      message: "Post unliked successfully",
      likes: finalLikes,
    });
  } catch (error) {
    console.error("Unlike Post Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}