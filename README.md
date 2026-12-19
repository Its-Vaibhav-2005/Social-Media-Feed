# TaskPlanet Social

A full-stack social feed and profile application built with React, Material UI (MUI), Node.js, Express, and MongoDB Atlas.

## Live Links & Submission Details

- **Frontend (Netlify):** https://social-media-feed-zk21.netlify.app/
- **Backend API (Render):** https://taskplanet-social-api-q3co.onrender.com
- **API Health Check:** https://taskplanet-social-api-q3co.onrender.com/api/health
- **GitHub Public Repo:** https://github.com/Its-Vaibhav-2005/Social-Media-Feed
- **MongoDB Atlas (Cluster / DB):** `taskplanetcluster.m3whwej.mongodb.net` / database `taskplanet` (`Users`, `Posts` collections)
  - Connection string format: `mongodb+srv://<username>:<password>@taskplanetcluster.m3whwej.mongodb.net/?retryWrites=true&w=majority` *(credentials are intentionally omitted from this public repository for security)*

*(Note: The backend runs on Render's free tier, so the first request after inactivity may take 30 to 50 seconds to wake up.)*

## Sample Test Accounts

All seeded demo accounts share the password **`Password123!`**:

| Username | Email | Password |
| :--- | :--- | :--- |
| `@aarav_dev` | `aarav.sharma@example.com` | `Password123!` |
| `@meera_notes` | `meera.iyer@example.com` | `Password123!` |
| `@rohan_builds` | `rohan.kulkarni@example.com` | `Password123!` |
| `@ananya_ui` | `ananya.verma@example.com` | `Password123!` |
| `@kabir_ops` | `kabir.nair@example.com` | `Password123!` |
| `@priya_writes` | `priya.patel@example.com` | `Password123!` |

You can also register a new account from `/signup`.

## Features

- **Account Creation & Auth:** Email/password signup and login with bcrypt password hashing and JWT sessions.
- **Feed-Only Endless Stream (`/`):** Displays 5 randomized posts on each refresh, loads 3 more as you reach the 3rd post from the bottom, and reshuffles seamlessly for endless scrolling.
- **2-Row Post Cards:** Content (`text`, `image`, or both) on Row 1; `@username` + date/time stacked on the left and compact `Send`, `Comment`, and `Like` icon-buttons on the right on Row 2.
- **Likes & Comments:** Instant optimistic like toggling and comment threads saved directly in MongoDB with liker and commenter usernames.
- **Instagram-Style Profile (`/profile`):** Edit profile (`username`, `bio`, optional password change), create posts (text, image upload up to 5 MB, or `http(s)` image URL), filter by `Posts` / `Photos` / `Text` in a 3-column square grid, and edit or delete existing posts in the post detail viewer.
- **Merged Legal Page (`/legal`):** Privacy Policy and Terms and Conditions in a single page (`/privacy` and `/terms` redirect to `/legal`).
- **Responsive Design:** Adapted for mobile, tablet, and desktop with a mobile navigation drawer.

## Project Structure

- `backend/` Express REST API and Mongoose models (`Users` and `Posts` collections only under the `taskplanet` database)
- `frontend/` React + Vite + Material UI client (deployed on Netlify with `public/_redirects` for SPA routing)

## Database Collections (`taskplanet`)

- `Users`: `username`, `usernameLower`, `email`, `bio`, `passwordHash`, `createdAt`, `updatedAt`
- `Posts`: `authorId`, `username`, `text`, `image`, `likes` (array of usernames), `comments` (array of `{ username, text, createdAt }`), `createdAt`, `updatedAt`

## Local Setup

### 1. Backend
```bash
cd backend
npm install
# Configure backend/.env (see backend/.env.example)
npm run check-db
npm run seed
npm run seed-more
npm run dev
```
The API runs on `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
npm install
# Set VITE_API_URL=http://localhost:5000 in frontend/.env
npm run dev
```
The app runs on `http://localhost:5173`.

## Deployment Configuration

### Backend (Render Web Service)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:** `MONGODB_URI`, `MONGODB_DB_NAME=taskplanet`, `JWT_SECRET`, `CLIENT_ORIGIN`

### Frontend (Netlify)
- **Base directory:** `frontend`
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://taskplanet-social-api-q3co.onrender.com`
