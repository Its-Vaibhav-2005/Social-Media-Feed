const express = require("express");
const mongoose = require("mongoose");
const Post = require("../models/Post");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const MAX_DATA_URL_LENGTH = 7 * 1024 * 1024; // ~5MB raw image

function validateImageInput(rawImage) {
  if (!rawImage || typeof rawImage !== "string") {
    return { valid: true, value: "" };
  }
  const trimmed = rawImage.trim();
  if (!trimmed) {
    return { valid: true, value: "" };
  }

  if (DATA_IMAGE_RE.test(trimmed)) {
    if (trimmed.length > MAX_DATA_URL_LENGTH) {
      return { valid: false, message: "Image must be smaller than 5 MB." };
    }
    return { valid: true, value: trimmed };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return { valid: true, value: trimmed };
    }
  } catch (_e) {
    // Fall through to invalid URL message.
  }

  return {
    valid: false,
    message: "Provide a valid http(s) image URL or upload an image file (PNG, JPG, WebP, GIF).",
  };
}

function hashSeed(input) {
  const str = String(input);
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seedNum) {
  let a = seedNum >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle(items, seed) {
  const arr = items.slice();
  const rand = mulberry32(hashSeed(seed));
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

// Public paginated feed (supports skip/limit and optional per-refresh random seed)
router.get("/", async (req, res) => {
  try {
    const filter = typeof req.query.filter === "string" ? req.query.filter : "all";
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const seed = typeof req.query.seed === "string" ? req.query.seed.trim() : "";

    const parsedSkip = Number.parseInt(req.query.skip, 10);
    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const skip = Number.isFinite(parsedSkip) && parsedSkip >= 0 ? parsedSkip : 0;
    const limit =
      Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 50) : 0;

    const query = {};
    if (filter === "text") {
      query.text = { $ne: "" };
      query.image = "";
    } else if (filter === "image") {
      query.image = { $ne: "" };
      query.text = "";
    } else if (filter === "both") {
      query.text = { $ne: "" };
      query.image = { $ne: "" };
    }

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      query.$or = [
        { username: regex },
        { text: regex },
        { "comments.username": regex },
        { "comments.text": regex },
      ];
    }

    const totalMatching = await Post.countDocuments(query);

    let posts;
    if (seed && filter !== "most_liked" && filter !== "most_commented") {
      const allIdDocs = await Post.find(query).select("_id").sort({ _id: 1 }).lean();
      const shuffledIds = seededShuffle(
        allIdDocs.map((doc) => doc._id),
        seed
      );
      const pageIds =
        limit > 0 ? shuffledIds.slice(skip, skip + limit) : shuffledIds.slice(skip);
      const fetched = await Post.find({ _id: { $in: pageIds } }).lean();
      const byId = new Map(fetched.map((doc) => [doc._id.toString(), doc]));
      posts = pageIds.map((id) => byId.get(id.toString())).filter(Boolean);
    } else if (filter === "most_liked") {
      const pipeline = [
        { $match: query },
        { $addFields: { likesCount: { $size: { $ifNull: ["$likes", []] } } } },
        { $sort: { likesCount: -1, createdAt: -1 } },
        { $skip: skip },
      ];
      if (limit > 0) pipeline.push({ $limit: limit });
      posts = await Post.aggregate(pipeline);
    } else if (filter === "most_commented") {
      const pipeline = [
        { $match: query },
        { $addFields: { commentsCount: { $size: { $ifNull: ["$comments", []] } } } },
        { $sort: { commentsCount: -1, createdAt: -1 } },
        { $skip: skip },
      ];
      if (limit > 0) pipeline.push({ $limit: limit });
      posts = await Post.aggregate(pipeline);
    } else {
      let cursor = Post.find(query).sort({ createdAt: -1 }).skip(skip);
      if (limit > 0) cursor = cursor.limit(limit);
      posts = await cursor.lean();
    }

    const [totalPosts, totalUsers] = await Promise.all([
      Post.countDocuments(),
      User.countDocuments(),
    ]);

    const nextSkip = skip + posts.length;
    const hasMore = nextSkip < totalMatching;

    return res.json({
      posts: posts.map(Post.serializePost),
      pagination: {
        skip,
        limit: limit || totalMatching,
        nextSkip,
        totalMatching,
        hasMore,
      },
      stats: {
        totalPosts,
        totalUsers,
        returnedPosts: posts.length,
      },
    });
  } catch (err) {
    console.error("Fetch posts error:", err.message);
    return res.status(500).json({ message: "Could not load posts." });
  }
});

// Get posts authored by the currently logged-in user (used on /profile)
router.get("/mine", requireAuth, async (req, res) => {
  try {
    const posts = await Post.find({ authorId: req.user.id }).sort({ createdAt: -1 }).lean();
    return res.json({
      posts: posts.map(Post.serializePost),
    });
  } catch (err) {
    console.error("Fetch my posts error:", err.message);
    return res.status(500).json({ message: "Could not load your posts." });
  }
});

// Create post: text, image, or both (at least one required)
router.post("/", requireAuth, async (req, res) => {
  try {
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    const imageCheck = validateImageInput(req.body.image);

    if (!imageCheck.valid) {
      return res.status(400).json({ message: imageCheck.message });
    }

    const image = imageCheck.value;
    if (!text && !image) {
      return res.status(400).json({
        message: "Please write some text, attach an image, or provide both.",
      });
    }

    if (text.length > 2000) {
      return res.status(400).json({ message: "Post text must be 2000 characters or fewer." });
    }

    const post = await Post.create({
      authorId: req.user.id,
      username: req.user.username,
      text,
      image,
      likes: [],
      comments: [],
    });

    return res.status(201).json({ post: post.toFeedObject() });
  } catch (err) {
    console.error("Create post error:", err.message);
    return res.status(500).json({ message: "Could not create post. Please try again." });
  }
});

// Edit an existing post owned by the current user
router.patch("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post id." });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    if (post.authorId.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only edit your own posts." });
    }

    const text = typeof req.body.text === "string" ? req.body.text.trim() : post.text;
    const imageInput = typeof req.body.image === "string" ? req.body.image : post.image;
    const imageCheck = validateImageInput(imageInput);

    if (!imageCheck.valid) {
      return res.status(400).json({ message: imageCheck.message });
    }

    if (!text && !imageCheck.value) {
      return res.status(400).json({
        message: "A post must keep text, an image, or both.",
      });
    }

    if (text.length > 2000) {
      return res.status(400).json({ message: "Post text must be 2000 characters or fewer." });
    }

    post.text = text;
    post.image = imageCheck.value;
    await post.save();

    return res.json({ post: post.toFeedObject() });
  } catch (err) {
    console.error("Update post error:", err.message);
    return res.status(500).json({ message: "Could not update post." });
  }
});

// Toggle like for current user (saves username inside post.likes)
router.post("/:id/like", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post id." });
    }

    const existing = await Post.findById(id).select("likes").lean();
    if (!existing) {
      return res.status(404).json({ message: "Post not found." });
    }

    const username = req.user.username;
    const alreadyLiked = Array.isArray(existing.likes) && existing.likes.includes(username);

    const update = alreadyLiked
      ? { $pull: { likes: username } }
      : { $addToSet: { likes: username } };

    const updated = await Post.findByIdAndUpdate(id, update, { new: true }).lean();
    return res.json({
      liked: !alreadyLiked,
      post: Post.serializePost(updated),
    });
  } catch (err) {
    console.error("Like toggle error:", err.message);
    return res.status(500).json({ message: "Could not update like." });
  }
});

// Add comment for current user (saves username + text inside post.comments)
router.post("/:id/comment", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post id." });
    }

    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    if (!text) {
      return res.status(400).json({ message: "Comment cannot be empty." });
    }
    if (text.length > 600) {
      return res.status(400).json({ message: "Comment must be 600 characters or fewer." });
    }

    const updated = await Post.findByIdAndUpdate(
      id,
      {
        $push: {
          comments: {
            username: req.user.username,
            text,
            createdAt: new Date(),
          },
        },
      },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ message: "Post not found." });
    }

    return res.status(201).json({
      post: Post.serializePost(updated),
    });
  } catch (err) {
    console.error("Comment error:", err.message);
    return res.status(500).json({ message: "Could not post comment." });
  }
});

// Allow author to delete their own post
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post id." });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    if (post.authorId.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own posts." });
    }

    await post.deleteOne();
    return res.json({ deleted: true, id });
  } catch (err) {
    console.error("Delete post error:", err.message);
    return res.status(500).json({ message: "Could not delete post." });
  }
});

module.exports = router;
