import { Request, Response } from "express";
import UserModel from "./user.model.js";
import Post from "../post/post.model.js";
import  User  from "./user.model.js";

// GET CURRENT LOGGED-IN USER
export async function getMe(req: Request, res: Response) {
  try {
    const user = await UserModel.findById(req.userId).select(
      "-password"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Get Me Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}


// GET PUBLIC USER PROFILE
export async function getUserProfile(req: Request, res: Response) {
  try {
   const username = req.params.username as string;
    const user = await UserModel.findOne({
      username: username.toLowerCase(),
    }).select("-password -email");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Get User Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}


// GET USER'S POSTS
export async function getUserPosts(req: Request, res: Response) {
  try {
    const username = req.params.username as string;
    const user = await UserModel.findOne({
      username: username.toLowerCase(),
    }).select("_id");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const posts = await Post.find({
      author: user._id,
    })
      .populate("author", "name username avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    console.error("Get User Posts Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}


// UPDATE CURRENT USER PROFILE
export async function updateProfile(req: Request, res: Response) {
  try {
    const { name, bio, avatar, moodPreference } = req.body;

    const user = await UserModel.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (name !== undefined) {
      user.name = name;
    }

    if (bio !== undefined) {
      user.bio = bio;
    }

    if (avatar !== undefined) {
      user.avatar = avatar;
    }

    if (moodPreference !== undefined) {
      user.moodPreference = moodPreference;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: {
        id: user._id,
        name: user.name,
        username: user.username,
        bio: user.bio,
        avatar: user.avatar,
        moodPreference: user.moodPreference,
      },
    });
  } catch (error) {
    console.error("Update Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}

//gettop artist
export const getTopArtists = async (req: any, res: any) => {
  try {
    const topArtists = await Post.aggregate([
      {
        $group: {
          _id: "$author",
          totalLikes: {
            $sum: "$likes",
          },
        },
      },

      {
        $sort: {
          totalLikes: -1,
        },
      },

      {
        $limit: 8,
      },

      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "artist",
        },
      },

      {
        $unwind: "$artist",
      },

      {
        $project: {
          _id: 0,
          userId: "$artist._id",
          name: "$artist.name",
          username: "$artist.username",
          totalLikes: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      artists: topArtists,
    });
  } catch (error) {
    console.error("Error fetching top artists:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch top artists",
    });
  }
};
//search users

export const searchUsers = async (req: any, res: any) => {
  try {
    const q = String(req.query.q || "").trim();

    // Empty search → no suggestions
    if (!q) {
      return res.status(200).json({
        success: true,
        users: [],
      });
    }

    const users = await User.find({
      username: {
        $regex: q,
        $options: "i",
      },
    })
      .select("_id username avatar")
      .sort({ username: 1 })
      .limit(8)
      .lean();

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Search users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search users",
    });
  }
};