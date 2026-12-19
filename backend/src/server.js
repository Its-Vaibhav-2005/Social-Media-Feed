const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { PORT, CLIENT_ORIGIN, MONGODB_DB_NAME } = require("./config/env");
const { connectDB } = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");

const app = express();

const DEFAULT_ALLOWED_ORIGINS = ["https://social-media-feed-zk21.netlify.app"];

const envOrigins = CLIENT_ORIGIN.split(",")
  .map((origin) => origin.trim().replace(/^['"]|['"]$/g, "").replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = [...new Set([...DEFAULT_ALLOWED_ORIGINS, ...envOrigins])];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.trim().replace(/\/+$/, "");
      if (
        allowedOrigins.includes("*") ||
        allowedOrigins.includes(normalized) ||
        /^https:\/\/[a-z0-9-]+--social-media-feed-zk21\.netlify\.app$/i.test(normalized) ||
        /^http:\/\/localhost:\d+$/.test(normalized) ||
        /^http:\/\/127\.0\.0\.1:\d+$/.test(normalized)
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: false,
  })
);

app.use(express.json({ limit: "8mb" }));

app.get("/", (_req, res) => {
  res.json({
    service: "TaskPlanet Social API",
    status: "ok",
    database: MONGODB_DB_NAME,
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    dbState: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    database: MONGODB_DB_NAME,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.use((err, _req, res, _next) => {
  if (err && err.type === "entity.too.large") {
    return res.status(413).json({ message: "Uploaded image payload is too large (max 5 MB)." });
  }
  console.error("Unhandled error:", err.message);
  return res.status(500).json({ message: err.message || "Internal server error." });
});

async function startServer() {
  try {
    await connectDB();
    console.log(`MongoDB connected to database: ${mongoose.connection.db.databaseName}`);
    app.listen(PORT, () => {
      console.log(`API server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

startServer();
