# TaskPlanet Social

A full-stack social feed application built with React, Material UI (MUI), Node.js, Express, and MongoDB Atlas.

## Project Structure

- `backend/` Express REST API and Mongoose models (`Users` and `Posts` collections only under the `taskplanet` database)
- `frontend/` React + Vite + Material UI client

## Database Collections (`taskplanet`)

- `Users`: `username`, `usernameLower`, `email`, `passwordHash`, `createdAt`, `updatedAt`
- `Posts`: `authorId`, `username`, `text`, `image`, `likes` (array of usernames), `comments` (array of `{ username, text, createdAt }`), `createdAt`, `updatedAt`

## Local Setup

### 1. Backend
```bash
cd backend
npm install
# Configure backend/.env (see backend/.env.example)
npm run check-db
npm run seed
npm run dev
```
The API runs on `http://localhost:5000`. Health check: `GET /api/health`.

### 2. Frontend
```bash
cd frontend
npm install
# Set VITE_API_URL=http://localhost:5000 in frontend/.env
npm run dev
```
The app runs on `http://localhost:5173`.

## Deploying Backend to Render

1. Create a Web Service pointing to `backend/` (Root Directory: `backend`).
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Set environment variables:
   - `MONGODB_URI`
   - `MONGODB_DB_NAME=taskplanet`
   - `JWT_SECRET` (random string, 32+ chars)
   - `CLIENT_ORIGIN` (your deployed frontend URL, e.g. `https://your-site.onrender.com`)
5. Update `frontend/.env` with `VITE_API_URL=https://your-backend-service.onrender.com` and rebuild the frontend.

## Seeded Test Accounts

All seeded users in `Users` share password `Password123!`:
- `aarav.sharma@example.com` (`@aarav_dev`)
- `meera.iyer@example.com` (`@meera_notes`)
- `rohan.kulkarni@example.com` (`@rohan_builds`)
- `ananya.verma@example.com` (`@ananya_ui`)
- `kabir.nair@example.com` (`@kabir_ops`)
- `priya.patel@example.com` (`@priya_writes`)
