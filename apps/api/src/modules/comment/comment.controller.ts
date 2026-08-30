import { Request, Response } from "express";
import Comment from "./comment.model.js";
import Post from "../post/post.model.js";

export async function createComment(
  req: Request<{ postId: string }>,
  res: Response
) {
  try {
    const { postId } = req.params;
    const { content } = req.body;

    // Check if post exists
    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Create comment
    const comment = await Comment.create({
      content,
      author: req.userId,
      post: postId,
    });

    // Increase comment count
    post.commentsCount += 1;
    await post.save();

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: comment,
    });
  } catch (error) {
    console.error("Create Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}

export async function getComments(
  req: Request<{ postId: string }>,
  res: Response
) {
  try {
    const { postId } = req.params;

    const comments = await Comment.find({ post: postId })
      .populate("author", "name username avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: comments,
    });
  } catch (error) {
    console.error("Get Comments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}
export async function deleteComment(
  req: Request<{ id: string }>,
  res: Response
) {
  try {
    const { id } = req.params;

    // Find comment
    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    // Check comment ownership
    if (comment.author.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this comment",
      });
    }

    // Delete comment
    await Comment.findByIdAndDelete(id);

    // Decrease comment count
    const post = await Post.findById(comment.post);

    if (post && post.commentsCount > 0) {
      post.commentsCount -= 1;
      await post.save();
    }

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    console.error("Delete Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}