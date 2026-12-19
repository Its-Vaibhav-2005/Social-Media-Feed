const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Post = require("../models/Post");
const { signToken, requireAuth } = require("../middleware/auth");

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_]{3,24}$/;

router.post("/signup", async (req, res) => {
  try {
    const rawUsername = typeof req.body.username === "string" ? req.body.username.trim() : "";
    const rawEmail = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!EMAIL_RE.test(rawEmail)) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    let username = rawUsername;
    if (!username) {
      const base = rawEmail
        .split("@")[0]
        .replace(/[^a-zA-Z0-9_]/g, "_")
        .slice(0, 18);
      username = base.length >= 3 ? base : `${base}_user`;
      const existingBase = await User.findOne({ usernameLower: username.toLowerCase() }).lean();
      if (existingBase) {
        username = `${username.slice(0, 19)}_${Math.floor(1000 + Math.random() * 9000)}`;
      }
    }

    if (!USERNAME_RE.test(username)) {
      return res.status(400).json({
        message: "Username must be 3 to 24 characters using letters, numbers, or underscores.",
      });
    }

    const existingEmail = await User.findOne({ email: rawEmail }).lean();
    if (existingEmail) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const existingUsername = await User.findOne({ usernameLower: username.toLowerCase() }).lean();
    if (existingUsername) {
      return res.status(409).json({ message: "This username is already taken." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      usernameLower: username.toLowerCase(),
      email: rawEmail,
      bio: "",
      passwordHash,
    });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: "Email or username is already registered." });
    }
    console.error("Signup error:", err.message);
    return res.status(500).json({ message: "Could not create account. Please try again." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const rawEmail = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!rawEmail || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: rawEmail }).select("+passwordHash");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    console.error("Login error:", err.message);
    return res.status(500).json({ message: "Could not log in. Please try again." });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User account not found." });
    }
    return res.json({ user: user.toSafeObject() });
  } catch (err) {
    console.error("Me error:", err.message);
    return res.status(500).json({ message: "Could not load account details." });
  }
});

router.patch("/profile", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("+passwordHash");
    if (!user) {
      return res.status(404).json({ message: "User account not found." });
    }

    const oldUsername = user.username;
    const rawUsername = typeof req.body.username === "string" ? req.body.username.trim() : user.username;
    const rawBio = typeof req.body.bio === "string" ? req.body.bio.trim() : user.bio || "";
    const currentPassword = typeof req.body.currentPassword === "string" ? req.body.currentPassword : "";
    const newPassword = typeof req.body.newPassword === "string" ? req.body.newPassword : "";

    if (!USERNAME_RE.test(rawUsername)) {
      return res.status(400).json({
        message: "Username must be 3 to 24 characters using letters, numbers, or underscores.",
      });
    }
    if (rawBio.length > 240) {
      return res.status(400).json({ message: "Bio must be 240 characters or fewer." });
    }

    if (rawUsername.toLowerCase() !== user.usernameLower) {
      const taken = await User.findOne({
        usernameLower: rawUsername.toLowerCase(),
        _id: { $ne: user._id },
      }).lean();
      if (taken) {
        return res.status(409).json({ message: "This username is already taken." });
      }
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: "Enter your current password to set a new password." });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters." });
      }
      const match = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!match) {
        return res.status(401).json({ message: "Current password is incorrect." });
      }
      user.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    user.username = rawUsername;
    user.usernameLower = rawUsername.toLowerCase();
    user.bio = rawBio;
    await user.save();

    // Keep denormalized usernames in Posts consistent without adding extra collections.
    if (rawUsername !== oldUsername) {
      await Promise.all([
        Post.updateMany({ authorId: user._id }, { $set: { username: rawUsername } }),
        Post.updateMany(
          { likes: oldUsername },
          { $set: { "likes.$[elem]": rawUsername } },
          { arrayFilters: [{ elem: oldUsername }] }
        ),
        Post.updateMany(
          { "comments.username": oldUsername },
          { $set: { "comments.$[comment].username": rawUsername } },
          { arrayFilters: [{ "comment.username": oldUsername }] }
        ),
      ]);
    }

    const token = signToken(user);
    return res.json({
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: "Username is already in use." });
    }
    console.error("Profile update error:", err.message);
    return res.status(500).json({ message: "Could not update profile." });
  }
});

module.exports = router;
