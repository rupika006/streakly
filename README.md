# Streakly ⚡ — Productivity OS

A premium, full-stack SaaS web application designed to help high performers track tasks, build habits, hit goals, and unlock rewards.

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Chart.js
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas
- **Authentication**: Custom JWT with NodeMailer OTP Email Verification

## Deployment Requirements
This project was strictly built for production deployment across Vercel (Frontend) and Render (Backend).

### 1. Database (MongoDB Atlas)
1. Set up a cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register).
2. Get your connection string (`mongodb+srv://...`).

### 2. Backend (Render)
1. Push the repository to GitHub.
2. Create a new **Web Service** on Render.
3. Connect your repository and set the Root Directory to `server`.
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Set the following Environment Variables in Render:
   - `MONGODB_URI`: (Your Atlas connection string)
   - `JWT_SECRET`: (Generate a secure random string)
   - `EMAIL_USER`: (Your Gmail address for sending OTPs)
   - `EMAIL_PASS`: (Your Gmail App Password)
   - `CLIENT_URL`: `https://streakly.vercel.app` (Your frontend URL later)

### 3. Frontend (Vercel)
1. Go to [Vercel](https://vercel.com/) and import your GitHub repository.
2. Set the Root Directory to `client`.
3. The Build Command should auto-detect as `npm run build`.
4. Set the following Environment Variables in Vercel:
   - `VITE_API_URL`: (Your Render backend URL, e.g., `https://streakly-api.onrender.com`)

## Local Development
To run locally:

1. Clone repo, run `npm install` in both `/client` and `/server`.
2. Set up `/server/.env` and `/client/.env` based on the `.env.example` files provided.
3. Start backend: `cd server && npm run dev`
4. Start frontend: `cd client && npm run dev`
