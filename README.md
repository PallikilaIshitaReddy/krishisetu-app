# KrishiSetu — Phygital Agri-Input Marketplace & Rural Micro-Franchise

**KrishiSetu** (placeholder brand) is a clean, minimal full-stack web application combining an online agricultural inputs catalog with village-level rural entrepreneurs (**micro-franchises / Village Kendras**) to deliver 100% authentic, QR-verified seeds, fertilizers, and crop protection products.

---

## Monorepo Architecture

```text
krishisetu-app/
├── frontend/                 # React (Vite) + Tailwind CSS + Lucide React → Deploy to Vercel
│   ├── public/
│   ├── src/
│   │   ├── components/       # Navbar, Hero, PhygitalModel, CatalogSection, ReserveModal, VerifyPartnerSection, Footer
│   │   ├── lib/api.js        # Reads import.meta.env.VITE_API_URL (default: http://localhost:5000)
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json           # SPA rewrite configuration
│   └── package.json
├── backend/                  # Node.js + Express + pre-seeded JSON store → Deploy to Render
│   ├── src/
│   │   ├── data/
│   │   │   ├── seed.js       # 9 sample agri-inputs, 9 lab-certified batch codes, 4 Village Kendras
│   │   │   └── store.js      # Atomic JSON file store (creates store.json automatically on boot)
│   │   └── server.js         # Express API, CORS config, validation, health check
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns `{ "status": "ok" }` for deployment health monitoring |
| `GET` | `/api/products` | Lists seeded inputs (supports `?category=` and `?q=`) |
| `GET` | `/api/products/:id` | Fetches single product details |
| `GET` | `/api/kendras` | Lists local Village Kendras for reservation pickup |
| `GET` | `/api/verify/:code` | Live batch authenticity verifier (case-insensitive) |
| `POST` | `/api/orders` | Creates a Kendra pickup / doorstep delivery reservation |
| `GET` | `/api/orders` | Lists recent reservations |
| `POST` | `/api/inquiries` | Saves Farmer or Micro-Franchise Applicant onboarding form |
| `GET` | `/api/inquiries` | Lists recent onboarding inquiries |

### Pre-Seeded Sample Batch Codes
Try these in the **Live Batch Authenticity Verifier**:
- `KS-SEED-2026` — HD-3086 Sharbati Wheat Seed
- `KS-FERT-884` — Nano Urea Liquid Nitrogen
- `KS-CROP-412` — Azoxystrobin + Difenoconazole SC
- `KS-SEED-309` — Pusa Basmati 1121 Paddy Seed

---

## Local Development

### Prerequisites
- Node.js `>= 18`
- npm `>= 9`

### 1. Start the Backend (`/backend`)
```bash
cd backend
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```
The API will run at `http://localhost:5000`. Verify at `http://localhost:5000/api/health`.

### 2. Start the Frontend (`/frontend`)
Open a second terminal:
```bash
cd frontend
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```
The web app will run at `http://localhost:5173`.

---

## Deployment Guide

### Part A: Deploy `/backend` to Render
1. Push this monorepo to GitHub/GitLab.
2. Sign in to [Render](https://render.com) → **New +** → **Web Service**.
3. Connect your repository and configure:
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add **Environment Variables**:
   - `ALLOWED_ORIGIN` = your Vercel production URL (e.g. `https://krishisetu.vercel.app`) — *do not add a trailing slash*. You can also pass multiple comma-separated origins (e.g. `https://krishisetu.vercel.app,https://krishisetu-git-main.vercel.app`).
   - `PORT` is automatically injected by Render (the server binds `process.env.PORT || 5000`).
5. Deploy and copy your Render service URL (e.g. `https://krishisetu-api.onrender.com`).
6. Confirm `https://<your-render-url>/api/health` returns `{"status":"ok"}`.

> **Persistence Note:** The backend uses a local JSON file store (`backend/src/data/store.json`) pre-seeded automatically on startup so it works out of the box with zero external database setup. On Render's free tier, the filesystem resets on redeploy/spin-down. For long-term production persistence, swap `src/data/store.js` with Postgres, Supabase, or a Render Persistent Disk.

### Part B: Deploy `/frontend` to Vercel
1. Sign in to [Vercel](https://vercel.com) → **Add New…** → **Project**.
2. Import the same repository and configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add **Environment Variable**:
   - `VITE_API_URL` = your Render backend URL (e.g. `https://krishisetu-api.onrender.com`) — *no trailing slash*.
4. Click **Deploy**.
   - `frontend/vercel.json` is already configured with SPA rewrites so deep routes serve `index.html`.
5. Once Vercel assigns your live domain, copy it back into Render's `ALLOWED_ORIGIN` environment variable and redeploy Render if needed to lock down CORS cleanly.

---

## Tech Stack
- **Frontend:** React 18, Vite 6, Tailwind CSS 3, Lucide React, Plus Jakarta Sans
- **Backend:** Node.js, Express 4, CORS, dotenv, pre-seeded JSON store
