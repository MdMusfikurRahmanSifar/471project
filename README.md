# NeedSponsor
# NeedSponsor

A MERN stack platform connecting clubs with sponsors.

## Features
- Club browsing
- Event listing
- Sponsorship system
- Payment system

## Tech Stack
- MongoDB
- Express.js
- Next.js
- Its a platform for clubs for showcasing their events to the sponsors.

## Deployment Note
- Set `NEXT_PUBLIC_API_BASE_URL` in the frontend to your hosted backend URL, for example `https://your-backend-domain.com`.
- For local network testing on phones or other devices, open the frontend with your computer's LAN IP and keep the backend reachable on port `1145`.
- If `NEXT_PUBLIC_API_BASE_URL` is left unset, the frontend now reuses the current browser hostname and calls `http://<same-host>:1145`.
- Hard-coding `http://localhost:1145` in the frontend will still break login and API calls for other devices such as phones.

## Vercel Setup
- Deploy `frontend/` as one Vercel project with `frontend` as the root directory.
- Deploy `Backend/` as a second Vercel project with `Backend` as the root directory.
- The backend is now Vercel-ready through [Backend/server.js](/d:/MernP1/Backend/server.js:1), which exports the Express app for Vercel and still supports local `node server.js`.
- Current frontend URL: `https://shahriarneedsponsor.vercel.app`
- Current backend URL: `https://needsponsorbackend.vercel.app`

### Frontend Vercel Environment Variables
- `NEXT_PUBLIC_API_BASE_URL=https://needsponsorbackend.vercel.app`

### Backend Vercel Environment Variables
- `MONGO_URI=...`
- `GEMINI_API_KEY=...`
- `GEMINI_MODEL=gemini-2.5-flash`
- `BACKEND_BASE_URL=https://needsponsorbackend.vercel.app`
- `FRONTEND_BASE_URL=https://shahriarneedsponsor.vercel.app`

### Optional Backend Environment Variables
- `SSLCOMMERZ_STORE_ID=...`
- `SSLCOMMERZ_STORE_PASSWORD=...`
- `SSLCOMMERZ_IS_SANDBOX=true`
- `PORT=1145`
- `HOST=0.0.0.0`

### Recommended Vercel Project Settings
- Frontend project root directory: `frontend`
- Backend project root directory: `Backend`
- Install command: leave default
- Build command: leave default
- Output directory: leave default
