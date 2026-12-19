const mongoose = require("mongoose");
const { connectDB } = require("../config/db");
const User = require("../models/User");
const Post = require("../models/Post");

const VERIFIED_IMAGES = [
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1487017159836-4e23ece2e4cf?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1483058712412-4245e9b90334?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=1000&q=80",
];

const TEXT_SAMPLES = [
  "Switched pagination to skip and limit on the feed endpoint so mobile browsers load 5 cards first instead of downloading everything at once.",
  "A clean notebook next to the keyboard still helps me untangle complex state flows faster than opening three diagram apps.",
  "Kept every API error response consistent with a single message field so frontend alerts stay predictable.",
  "Morning walk before checking Slack or email made the entire debugging session calmer today.",
  "Removed duplicate margins around the post card footer. One clean hairline divider reads much better.",
  "Checked our MongoDB Atlas indexes for Users and Posts. Compound sorting on createdAt descending stays fast even as the collection grows.",
  "When reviewing pull requests, writing one clear question beats listing five vague style nitpicks.",
  "Testing image upload rejection for files over 5 MB saved us from oversized payloads in MongoDB documents.",
  "Read two chapters on distributed systems before bed. Practical examples always stick better than abstract notation.",
  "Updated the profile page so editing a username also syncs existing posts, likes, and comments in one clean batch.",
  "Keeping the main feed free of extra banners gives each post room to breathe on small laptop screens.",
  "Spent twenty minutes organizing old environment templates so new contributors can run the stack in under five minutes.",
  "Icon buttons next to timestamps keep dense feed cards compact while staying easy to tap on touch devices.",
  "Backed up my local scratch notes into plain markdown files. Zero lock-in and instant grep search.",
  "Checked contrast ratios for secondary timestamps and icon states across white card backgrounds.",
  "Writing small integration scripts against localhost catches CORS and status code mismatches early.",
  "Short daily status updates in writing beat long recurring meetings almost every time.",
  "Learned to double-check DNS resolver defaults on Windows before assuming a cloud database is down.",
  "Reorganized the backend routes folder into auth and posts modules. Easy to navigate without deep nesting.",
  "Took a full hour off screens after lunch and spotted the off-by-one bug within five minutes of coming back.",
  "Consistent date formatting with day, month, year, and time removes ambiguity across time zones.",
  "Added client-side image preview inside the post editor so you can confirm the right photo before saving.",
  "Keeping database schemas minimal helps new features stay honest and fast to query.",
  "Tried batching small CSS polish fixes into one focused pass instead of nudging pixels between API tasks.",
  "Clear validation messages right below the form input prevent users from guessing why submit failed.",
  "Verified that logging out clears the stored JWT token and updates header navigation immediately.",
  "Early morning coffee and quiet terminal output are hard to beat before the inbox wakes up.",
  "Replaced nested ternaries inside the feed component with two simple helper functions.",
  "Double-checked that every external photo URL returns HTTP 200 before saving seed records.",
  "Reviewed keyboard tab order on the login, signup, and profile forms. Focus rings remain clearly visible.",
  "Saved a quick note on IntersectionObserver thresholds so endless scroll fetches the next batch smoothly.",
  "Trimming trailing slashes from VITE_API_URL avoids double-slash bugs when pointing at Render.",
  "Kept legal pages readable with plain sentences describing exactly which collections hold user data.",
  "Fixed a minor scroll restoration glitch by resetting scroll to top on every client route transition.",
];

const COMMENT_POOL = [
  "Good tip, keeping this in mind for our next release.",
  "Clean approach. Much easier to maintain long term.",
  "Completely agree with this point.",
  "Just tried something similar yesterday and it worked smoothly.",
  "Thanks for sharing the note.",
  "Helpful reminder for local Windows setups too.",
  "That layout feels much calmer to scan.",
  "Simple and reliable beats over-engineered every time.",
  "Saved me a few minutes of debugging next week.",
  "Nice shot, the lighting came out well.",
  "Checked the updated flow and everything responds fast.",
  "Keeping the schema small was a smart call.",
];

async function seedMore() {
  try {
    await connectDB();
    console.log("Connected to database:", mongoose.connection.db.databaseName);

    const users = await User.find().sort({ createdAt: 1 }).lean();
    if (users.length === 0) {
      throw new Error("No users found. Run `npm run seed` first.");
    }

    const existingCount = await Post.countDocuments();
    if (existingCount >= 76) {
      console.log(`Posts collection already has ${existingCount} documents. Skipping.`);
      return;
    }

    const needed = 50;
    const baseTime = Date.now() - 80 * 60 * 60 * 1000;
    const docs = [];

    for (let i = 0; i < needed; i += 1) {
      const author = users[i % users.length];
      // Cycle evenly: 0=both, 1=text, 2=image
      const mode = i % 3;
      const text = mode === 2 ? "" : TEXT_SAMPLES[i % TEXT_SAMPLES.length];
      const image = mode === 1 ? "" : VERIFIED_IMAGES[i % VERIFIED_IMAGES.length];

      const likeCount = (i % 5) + 1;
      const likes = [];
      for (let l = 0; l < likeCount; l += 1) {
        const liker = users[(i + l + 1) % users.length].username;
        if (!likes.includes(liker)) {
          likes.push(liker);
        }
      }

      const commentCount = i % 4 === 0 ? 3 : i % 2 === 0 ? 2 : 1;
      const createdAt = new Date(baseTime - i * 3 * 60 * 60 * 1000);
      const comments = [];
      for (let c = 0; c < commentCount; c += 1) {
        const commenter = users[(i + c + 2) % users.length].username;
        comments.push({
          username: commenter,
          text: COMMENT_POOL[(i + c * 3) % COMMENT_POOL.length],
          createdAt: new Date(createdAt.getTime() + (c + 1) * 18 * 60 * 1000),
        });
      }

      docs.push({
        authorId: author._id,
        username: author.username,
        text,
        image,
        likes,
        comments,
        createdAt,
        updatedAt: createdAt,
      });
    }

    await Post.insertMany(docs);

    const totalPosts = await Post.countDocuments();
    const textOnly = await Post.countDocuments({ text: { $ne: "" }, image: "" });
    const imageOnly = await Post.countDocuments({ image: { $ne: "" }, text: "" });
    const both = await Post.countDocuments({ text: { $ne: "" }, image: { $ne: "" } });

    console.log(`Inserted ${docs.length} more posts.`);
    console.log(`Total posts now: ${totalPosts} (text: ${textOnly}, image: ${imageOnly}, both: ${both})`);
  } catch (err) {
    console.error("Seed more failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedMore();
