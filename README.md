# CardForge: MERN profile card generator

Features: JWT auth (bcrypt, rate limited), card create/edit/delete, live preview, 3 themes,
photo upload, public share link with view counter, QR code, PNG download.

## Run
Needs Node 18.18+ and MongoDB (local, or put an Atlas URI in `backend/.env`).

    npm install
    npm run dev

Open http://localhost:5173. Change `JWT_SECRET` before deploying.

## API
POST /api/auth/register, /api/auth/login
GET, POST /api/cards; PUT, DELETE /api/cards/:id (auth)
GET /api/public/:slug
