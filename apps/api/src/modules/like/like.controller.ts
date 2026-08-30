import { Request, Response } from "express";
import Like from "./like.model.js"
import Post from "../post/post.model.js";

export async function likePost(  req: Request<{ id: string }>, res: Response) {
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

    // Create like
    await Like.create({
      user: req.userId,
      post: id,
    });

    // Increase like count
    post.likes += 1;
    await post.save();

    return res.status(200).json({
      success: true,
      message: "Post liked successfully",
      likes: post.likes,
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

    post.likes -= 1;
    await post.save();

    return res.status(200).json({
      success: true,
      message: "Post unliked successfully",
      likes: post.likes,
    });
  } catch (error) {
    console.error("Unlike Post Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}