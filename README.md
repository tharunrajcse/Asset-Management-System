# Asset Issue Tracker

Simple full-stack issue tracking for colleges/offices to report asset problems and for an admin/asset team to manage and resolve them.

## Tech

- Frontend: React + Tailwind (Vite)
- Backend: Node + Express
- DB: MongoDB (Mongoose)
- Auth: JWT (role-based: `user`, `admin`)
- Charts: Recharts
- Excel export: SheetJS (XLSX)

## Quickstart (local)

### 0) Start MongoDB (option A: Docker)

```bash
docker compose up -d
```

Or run MongoDB locally and set `MONGO_URI` accordingly.

### 1) Backend

1. Create `backend/.env`:

```
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/asset-issue-tracker
JWT_SECRET=change-me
JWT_EXPIRES_IN=7d
```

2. Install + run:

```bash
npm install
npm run dev:backend
```

The first run seeds demo accounts:

- Admin: `admin@demo.com` / `Admin@123`
- User: `user@demo.com` / `User@123`

### 2) Frontend

```bash
npm install
npm run dev:frontend
```

Open the app at the URL printed by Vite.

### Run both (2 terminals)

- Terminal A:

```bash
npm run dev:backend
```

- Terminal B:

```bash
npm run dev:frontend
```

## Scripts

- `npm run dev`: starts backend + frontend
- `npm run dev:backend`: backend only
- `npm run dev:frontend`: frontend only

