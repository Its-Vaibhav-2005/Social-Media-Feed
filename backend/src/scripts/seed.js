const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { connectDB } = require("../config/db");
const User = require("../models/User");
const Post = require("../models/Post");

const SEED_USERS = [
  { username: "aarav_dev", email: "aarav.sharma@example.com", password: "Password123!" },
  { username: "meera_notes", email: "meera.iyer@example.com", password: "Password123!" },
  { username: "rohan_builds", email: "rohan.kulkarni@example.com", password: "Password123!" },
  { username: "ananya_ui", email: "ananya.verma@example.com", password: "Password123!" },
  { username: "kabir_ops", email: "kabir.nair@example.com", password: "Password123!" },
  { username: "priya_writes", email: "priya.patel@example.com", password: "Password123!" },
];

const HOURS_AGO = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000);

const SEED_POSTS = [
  // Text-only posts (9)
  {
    username: "aarav_dev",
    text: "Moved our API environment config to a single .env file today. Swapping localhost for the Render service URL now takes one line change.",
    image: "",
    likes: ["meera_notes", "rohan_builds", "kabir_ops"],
    comments: [
      { username: "rohan_builds", text: "Always worth keeping an .env.example next to it for teammates.", hoursAgo: 1 },
      { username: "kabir_ops", text: "Also remember to configure CORS for the deployed frontend origin.", hoursAgo: 0.5 },
    ],
    hoursAgo: 2,
  },
  {
    username: "meera_notes",
    text: "Simple checklist before pushing a MongoDB feature: check index uniqueness, handle duplicate key 11000 errors, and never return password hashes in API payloads.",
    image: "",
    likes: ["aarav_dev", "ananya_ui", "priya_writes", "kabir_ops"],
    comments: [
      { username: "aarav_dev", text: "Using select: false on passwordHash in Mongoose saves a lot of worry.", hoursAgo: 5 },
    ],
    hoursAgo: 6,
  },
  {
    username: "kabir_ops",
    text: "Quick note for anyone hitting querySrv ECONNREFUSED on Windows with Node: check what DNS server c-ares picked up with dns.getServers(). Adding a fallback resolver solves it quickly.",
    image: "",
    likes: ["aarav_dev", "rohan_builds"],
    comments: [
      { username: "meera_notes", text: "Ran into that last month on a fresh laptop setup. Good reminder.", hoursAgo: 9 },
    ],
    hoursAgo: 11,
  },
  {
    username: "priya_writes",
    text: "Rewrote our onboarding instructions to drop filler paragraphs and keep only the steps a new user actually needs. Support questions dropped noticeably the next week.",
    image: "",
    likes: ["ananya_ui", "meera_notes"],
    comments: [],
    hoursAgo: 16,
  },
  {
    username: "rohan_builds",
    text: "Optimistic UI feels snappy, though reconciling the card directly with the server response is what keeps like counts accurate across tabs.",
    image: "",
    likes: ["aarav_dev", "ananya_ui", "meera_notes"],
    comments: [
      { username: "ananya_ui", text: "Agreed. Returning the updated document from the like endpoint keeps state clean.", hoursAgo: 19 },
    ],
    hoursAgo: 21,
  },
  {
    username: "ananya_ui",
    text: "Testing rectangular 6px border radii across every button and input today. Tighter corners keep dense social feeds easier to scan than rounded pills.",
    image: "",
    likes: ["priya_writes", "rohan_builds", "aarav_dev"],
    comments: [
      { username: "priya_writes", text: "Much calmer to look at when there are lots of cards in one column.", hoursAgo: 26 },
    ],
    hoursAgo: 28,
  },
  {
    username: "meera_notes",
    text: "Two collections only, Users and Posts. Keeping likes as a username array and comments as subdocuments avoids extra joins for a feed this size.",
    image: "",
    likes: ["kabir_ops", "aarav_dev"],
    comments: [
      { username: "kabir_ops", text: "Clean schema. Fast reads too because each card loads in one query.", hoursAgo: 35 },
    ],
    hoursAgo: 38,
  },
  {
    username: "priya_writes",
    text: "Reviewed our privacy policy and terms pages line by line. Plain English explaining what data is stored in the database is far better than copied legal boilerplate.",
    image: "",
    likes: ["meera_notes", "ananya_ui", "kabir_ops"],
    comments: [],
    hoursAgo: 46,
  },
  {
    username: "rohan_builds",
    text: "Reminder to test empty states and validation errors as carefully as the happy path. Try submitting a blank post, a whitespace-only comment, and a bad image URL.",
    image: "",
    likes: ["aarav_dev", "priya_writes"],
    comments: [
      { username: "aarav_dev", text: "Adding a server-side check for empty trimmed strings caught a sneaky edge case.", hoursAgo: 52 },
    ],
    hoursAgo: 55,
  },

  // Image-only posts (8)
  {
    username: "ananya_ui",
    text: "",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=80",
    likes: ["aarav_dev", "meera_notes", "rohan_builds"],
    comments: [
      { username: "aarav_dev", text: "Clean desk setup.", hoursAgo: 3 },
    ],
    hoursAgo: 4,
  },
  {
    username: "rohan_builds",
    text: "",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80",
    likes: ["priya_writes", "meera_notes"],
    comments: [
      { username: "priya_writes", text: "Morning coffee before standup.", hoursAgo: 7 },
    ],
    hoursAgo: 8,
  },
  {
    username: "kabir_ops",
    text: "",
    image: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1000&q=80",
    likes: ["ananya_ui", "priya_writes", "aarav_dev", "meera_notes"],
    comments: [
      { username: "meera_notes", text: "Quiet view to reset after a long sprint.", hoursAgo: 13 },
    ],
    hoursAgo: 14,
  },
  {
    username: "meera_notes",
    text: "",
    image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=1000&q=80",
    likes: ["rohan_builds", "ananya_ui"],
    comments: [],
    hoursAgo: 20,
  },
  {
    username: "priya_writes",
    text: "",
    image: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1000&q=80",
    likes: ["meera_notes", "kabir_ops"],
    comments: [
      { username: "ananya_ui", text: "Good lighting on that workspace.", hoursAgo: 31 },
    ],
    hoursAgo: 32,
  },
  {
    username: "aarav_dev",
    text: "",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80",
    likes: ["kabir_ops", "rohan_builds", "meera_notes"],
    comments: [],
    hoursAgo: 42,
  },
  {
    username: "ananya_ui",
    text: "",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80",
    likes: ["priya_writes", "aarav_dev"],
    comments: [
      { username: "rohan_builds", text: "Bright studio space.", hoursAgo: 58 },
    ],
    hoursAgo: 60,
  },
  {
    username: "kabir_ops",
    text: "",
    image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=80",
    likes: ["aarav_dev", "meera_notes", "rohan_builds", "ananya_ui"],
    comments: [],
    hoursAgo: 72,
  },

  // Both text and image posts (9)
  {
    username: "aarav_dev",
    text: "Spent the afternoon verifying REST routes with clean JSON responses. Having a single serializer for posts makes both the feed and detail states consistent.",
    image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1000&q=80",
    likes: ["meera_notes", "kabir_ops", "rohan_builds", "ananya_ui"],
    comments: [
      { username: "meera_notes", text: "One serializer avoids mismatch between create and list responses.", hoursAgo: 2 },
    ],
    hoursAgo: 3,
  },
  {
    username: "rohan_builds",
    text: "Pair review session helped us simplify the feed filters to All, Text, Image, Both, Most Liked, and Most Commented. Every option maps directly to a real query.",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80",
    likes: ["aarav_dev", "priya_writes", "ananya_ui"],
    comments: [
      { username: "priya_writes", text: "Much easier to verify each post type quickly during QA.", hoursAgo: 4 },
    ],
    hoursAgo: 5,
  },
  {
    username: "meera_notes",
    text: "Mapped out next week's release schedule on paper before opening the issue tracker. Crossing off small finished milestones keeps momentum steady.",
    image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1000&q=80",
    likes: ["priya_writes", "ananya_ui", "kabir_ops"],
    comments: [],
    hoursAgo: 10,
  },
  {
    username: "ananya_ui",
    text: "Working on spacing rhythm for the social composer card. Giving the textarea generous padding and clear action buttons underneath makes posting effortless.",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=80",
    likes: ["aarav_dev", "meera_notes", "rohan_builds"],
    comments: [
      { username: "rohan_builds", text: "Also keeping the preview thumbnail above the toolbar helps confirm the image.", hoursAgo: 15 },
    ],
    hoursAgo: 17,
  },
  {
    username: "kabir_ops",
    text: "Documenting deployment settings for Render today: build command, start command, MONGODB_URI, MONGODB_DB_NAME, JWT_SECRET, and CLIENT_ORIGIN.",
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=80",
    likes: ["aarav_dev", "meera_notes"],
    comments: [
      { username: "aarav_dev", text: "Having a dedicated /api/health route makes Render checks straightforward.", hoursAgo: 22 },
    ],
    hoursAgo: 24,
  },
  {
    username: "priya_writes",
    text: "Checked readability across desktop and narrow mobile widths. Wrapping card content cleanly and avoiding tiny labels makes long comments much easier to read.",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=80",
    likes: ["ananya_ui", "meera_notes", "rohan_builds"],
    comments: [],
    hoursAgo: 30,
  },
  {
    username: "rohan_builds",
    text: "Sketched out the authentication flow from signup to posting: create account, receive JWT, store session in the browser, attach Bearer token on writes.",
    image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1000&q=80",
    likes: ["kabir_ops", "aarav_dev"],
    comments: [
      { username: "kabir_ops", text: "Simple and easy to reason about without extra session storage.", hoursAgo: 40 },
    ],
    hoursAgo: 44,
  },
  {
    username: "meera_notes",
    text: "Switched to testing with real usernames saved inside likes and comments so you can always inspect who engaged on a post directly in MongoDB Atlas.",
    image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1000&q=80",
    likes: ["aarav_dev", "ananya_ui", "priya_writes"],
    comments: [
      { username: "priya_writes", text: "Transparency in the data model makes debugging much faster.", hoursAgo: 49 },
    ],
    hoursAgo: 50,
  },
  {
    username: "priya_writes",
    text: "Wrapping up this week's review with the team. Keeping the interface honest, fast, and free of fake counters feels much better than stuffing extra widgets in.",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80",
    likes: ["aarav_dev", "meera_notes", "rohan_builds", "ananya_ui", "kabir_ops"],
    comments: [
      { username: "ananya_ui", text: "Every number on screen comes straight from the database.", hoursAgo: 62 },
    ],
    hoursAgo: 66,
  },
];

async function seed() {
  try {
    await connectDB();
    console.log("Connected to database:", mongoose.connection.db.databaseName);

    const userMap = new Map();
    for (const entry of SEED_USERS) {
      let user = await User.findOne({ usernameLower: entry.username.toLowerCase() });
      if (!user) {
        const passwordHash = await bcrypt.hash(entry.password, 10);
        user = await User.create({
          username: entry.username,
          usernameLower: entry.username.toLowerCase(),
          email: entry.email.toLowerCase(),
          passwordHash,
        });
        console.log("Created user:", user.username);
      } else {
        console.log("User already exists:", user.username);
      }
      userMap.set(user.username, user);
    }

    const existingCount = await Post.countDocuments();
    if (existingCount > 0) {
      console.log(`Posts collection already has ${existingCount} documents. Skipping duplicate seed.`);
      return;
    }

    const docs = SEED_POSTS.map((p) => {
      const author = userMap.get(p.username);
      const createdAt = HOURS_AGO(p.hoursAgo);
      return {
        authorId: author._id,
        username: author.username,
        text: p.text,
        image: p.image,
        likes: p.likes,
        comments: p.comments.map((c) => ({
          username: c.username,
          text: c.text,
          createdAt: HOURS_AGO(c.hoursAgo),
        })),
        createdAt,
        updatedAt: createdAt,
      };
    });

    await Post.insertMany(docs);

    const finalUsers = await User.countDocuments();
    const finalPosts = await Post.countDocuments();
    const textOnly = await Post.countDocuments({ text: { $ne: "" }, image: "" });
    const imageOnly = await Post.countDocuments({ image: { $ne: "" }, text: "" });
    const both = await Post.countDocuments({ text: { $ne: "" }, image: { $ne: "" } });

    console.log("Seed complete.");
    console.log(`Users count: ${finalUsers}`);
    console.log(`Posts count: ${finalPosts} (text: ${textOnly}, image: ${imageOnly}, both: ${both})`);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
