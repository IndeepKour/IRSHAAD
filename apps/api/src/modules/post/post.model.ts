import mongoose, { Schema } from "mongoose";

const stickerSchema = new Schema(
  {
    id: {
      type: String,
      required: true,
    },

    x: {
      type: Number,
      default: 50,
    },

    y: {
      type: Number,
      default: 50,
    },

    scale: {
      type: Number,
      default: 1,
    },

    rotation: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const designSchema = new Schema(
  {
    // Post size / canvas ratio
    size: {
      type: String,
      enum: [
        "square",
        "portrait",
        "tall",
        "story",
        "landscape",
      ],
      default: "portrait",
    },

    // Background
    backgroundType: {
      type: String,
      enum: ["color", "image", "template"],
      default: "color",
    },

    backgroundColor: {
      type: String,
      default: "#F5EEE4",
    },

    backgroundUrl: {
      type: String,
      default: null,
    },

    templateId: {
      type: String,
      default: null,
    },

    // Text styling
    textColor: {
      type: String,
      default: "#49382F",
    },

    fontFamily: {
      type: String,
      default: "serif",
    },

    fontSize: {
      type: Number,
      default: 18,
    },

    alignment: {
      type: String,
      enum: ["left", "center", "right"],
      default: "center",
    },

    // Vertical placement of the words inside the card
    verticalAlign: {
      type: String,
      enum: ["top", "center", "bottom"],
      default: "center",
    },

    // Optional CSS filter applied to the page (e.g. sepia, contrast)
    filter: {
      type: String,
      default: "none",
    },

    // Effects
    effects: {
      overlay: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },

      blur: {
        type: Number,
        default: 0,
        min: 0,
        max: 20,
      },

      grain: {
        type: Boolean,
        default: false,
      },

      vignette: {
        type: Boolean,
        default: false,
      },
    },

    // Stickers
    stickers: {
      type: [stickerSchema],
      default: [],
    },
  },
  { _id: false }
);

/**
 * A single card in a multi-page post. A post can hold up to three of these;
 * the feed shows the first one and the reader swipes through the rest.
 */
const pageSchema = new Schema(
  {
    content: {
      type: String,
      required: true,
      trim: true,
    },

    design: {
      type: designSchema,
      default: () => ({}),
    },
  },
  { _id: false }
);

const postSchema = new Schema(
  {
    title: {
      type: String,
      trim: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

    // What kind of writing is this?
    type: {
      type: String,
      enum: ["shayari", "quote", "poem"],
      default: "shayari",
    },

    // Mood selected by the creator
    mood: {
      type: String,
      enum: [
        "sad",
        "happy",
        "love",
        "lonely",
        "motivational",
        "friendship",
        "life",
        "other",
      ],
      default: "other",
    },

    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    likes: {
      type: Number,
      default: 0,
    },

    commentsCount: {
      type: Number,
      default: 0,
    },

    // Optional multi-page cards (max 3). When empty, `content`/`design`
    // are used as a single-page post.
    pages: {
      type: [pageSchema],
      default: [],
    },

    // Complete visual design created by the user
    design: {
      type: designSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

const Post = mongoose.model("Post", postSchema);

export default Post;