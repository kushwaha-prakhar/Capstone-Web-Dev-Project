# AskLive

AskLive is a simple MERN live-question board for seminars and events. Audiences ask and upvote questions, hosts answer the best ones, and hosts can create live polls. It uses JavaScript, Express, MongoDB/Mongoose, React, Vite, and Socket.IO.

Place an autumn forest photo at `asklive/client/public/forest.jpg`. If the file is not present, the frontend automatically uses a dark brown gradient fallback.

## Prerequisites

- Node.js 18.18 or newer
- MongoDB Community Server running locally
- MongoDB Compass

## Install

```powershell
cd D:\ask-live\asklive\server
npm install

cd D:\ask-live\asklive\client
npm install
```

## Environment

Copy `server/.env.example` to `server/.env` if needed, then set secure secret values. The local MongoDB URI is:

```text
mongodb://127.0.0.1:27017/asklive
```

The MongoDB database is not necessarily listed before a record is saved. Open `asklive` in MongoDB Compass after registering a user or seeding the admin.

In Compass:

1. Choose **Add new connection**.
2. Enter `mongodb://127.0.0.1:27017`.
3. Connect.
4. Open the `asklive` database after the first record is created.

## Seed the admin

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`, then run:

```powershell
cd D:\ask-live\asklive\server
npm run seed:admin
```

Do not register an account with the `admin` role through the public registration form. Public registration allows only `host` and `audience`.

## Run

Start MongoDB first, then start the server with `node --watch`:

```powershell
cd D:\ask-live\asklive\server
npm run dev
```

Start the Vite client in another terminal:

```powershell
cd D:\ask-live\asklive\client
npm run dev
```

Open:

- React app: `http://localhost:5173`
- API health check: `http://localhost:5000/api/health`

The Vite proxy forwards `/api` and `/socket.io` to `http://localhost:5000` by default. To proxy to a different backend (for example, your Render API), set `API_PROXY_TARGET` in `client/.env` to the backend origin, then restart Vite. Browser requests remain same-origin, so CORS is not required.

The Vite proxy is for development only. When hosting the built frontend, configure the web host or reverse proxy to forward `/api` and `/socket.io` to the backend on the same origin.

## Access tokens and storage

The client stores the access token and refresh token in `localStorage`. This is acceptable for this student project but is not recommended for a high-security production application.

Refresh tokens are rotated on every refresh and only a SHA-256 hash is stored in MongoDB.

## Basic test flow

1. Open MongoDB Compass and connect to `mongodb://127.0.0.1:27017`.
2. Run the admin seed and start both servers.
3. Register a host account.
4. Register an audience account.
5. Sign in as the host and create an event.
6. Copy the generated event code.
7. Sign in as the audience user and join with the code.
8. Post questions and upvote other users' questions.
9. Test an anonymous question and confirm no author is shown.
10. As the host, mark a question answered or delete it.
11. As the host, create a poll and close it.
12. As the audience user, vote once and confirm repeat voting is rejected.

## Two-browser test

Use one normal browser window and one private/incognito window:

1. Sign in as the host in the normal window.
2. Create an event and copy its code.
3. Sign in as the audience user in the private window.
4. Join the event using the code.
5. Post a question from the private window.
6. Confirm it appears live in the host's normal window.
7. Upvote it from the audience window and confirm the count changes live.
8. Answer or delete it from the host window and confirm the update appears live.

Normal tabs share `localStorage`, so separate windows do not isolate users. A private/incognito window provides separate browser storage for the audience session.

## Final test checklist

- `npm run dev` starts the server on port 5000.
- `npm run dev` in the client starts Vite on port 5173.
- `/api/health` returns `status: ok`.
- Host and audience registration work.
- Admin registration is rejected.
- The seeded admin can access `/admin`.
- Host creates an event and receives a 6-character code.
- Audience joins with an uppercase or lowercase code.
- Closed events reject questions, upvotes, and votes.
- Anonymous questions do not expose author IDs or names.
- Upvotes and poll votes cannot be duplicated.
- Socket updates appear in both browser sessions.
- Closed events and polls show closed states.
- The keyword panel updates as questions change.
- Mobile layout remains usable.
