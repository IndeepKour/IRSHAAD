import mongoose, { Schema } from "mongoose";

const groupMessageSchema = new Schema(
  {
    group: {
      type: Schema.Types.ObjectId,
      ref: "Group",
      required: true,
      index: true,
    },

    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    text: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    imageUrl: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

groupMessageSchema.index({ group: 1, createdAt: -1 });

export default mongoose.model("GroupMessage", groupMessageSchema);
