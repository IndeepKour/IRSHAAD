import { Request, Response } from "express";
import Comment from "./comment.model.js";
import Post from "../post/post.model.js";

const DEFAULT_PAGE_SIZE = 30;
const MAX_PAGE_SIZE = 100;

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

    // Atomically increase comment count
    const updatedPost = await Post.findByIdAndUpdate(
      postId,
      { $inc: { commentsCount: 1 } },
      { new: true }
    );

    // Return the comment with its author so the UI can render it immediately
    await comment.populate("author", "name username avatar");

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      commentsCount: updatedPost?.commentsCount ?? 0,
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

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      MAX_PAGE_SIZE,
      Math.max(1, Number(req.query.limit) || DEFAULT_PAGE_SIZE)
    );
    const skip = (page - 1) * limit;

    const [comments, total] = await Promise.all([
      Comment.find({ post: postId })
        .populate("author", "name username avatar")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Comment.countDocuments({ post: postId }),
    ]);

    return res.status(200).json({
      success: true,
      count: comments.length,
      total,
      page,
      pages: Math.ceil(total / limit),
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

    // Decrease comment count without allowing it to go negative
    const updatedPost = await Post.findByIdAndUpdate(
      comment.post,
      { $inc: { commentsCount: -1 } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
      commentsCount: Math.max(0, updatedPost?.commentsCount ?? 0),
    });
  } catch (error) {
    console.error("Delete Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}