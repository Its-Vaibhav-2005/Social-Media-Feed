const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 600,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const postSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    text: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    likes: {
      type: [String],
      default: [],
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: "Posts",
  }
);

postSchema.pre("validate", function ensureTextOrImage(next) {
  const hasText = Boolean(this.text && this.text.trim().length > 0);
  const hasImage = Boolean(this.image && this.image.trim().length > 0);

  if (!hasText && !hasImage) {
    this.invalidate("text", "A post must include text, an image, or both.");
  }
  next();
});

postSchema.index({ createdAt: -1 });

function serializePost(doc) {
  const likes = Array.isArray(doc.likes) ? doc.likes : [];
  const comments = Array.isArray(doc.comments) ? doc.comments : [];
  return {
    id: doc._id.toString(),
    authorId: doc.authorId ? doc.authorId.toString() : "",
    username: doc.username,
    text: doc.text || "",
    image: doc.image || "",
    likes,
    likesCount: likes.length,
    comments: comments.map((c) => ({
      id: c._id ? c._id.toString() : "",
      username: c.username,
      text: c.text,
      createdAt: c.createdAt,
    })),
    commentsCount: comments.length,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

postSchema.methods.toFeedObject = function toFeedObject() {
  return serializePost(this);
};

const Post = mongoose.model("Post", postSchema);
Post.serializePost = serializePost;

module.exports = Post;
