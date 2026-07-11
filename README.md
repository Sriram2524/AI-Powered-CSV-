# GrowEasy AI CSV Importer

An AI-powered CSV importer that maps leads from **any** spreadsheet layout (Facebook exports, Google Ads exports, manual sheets, etc.) into GrowEasy's fixed CRM schema — automatically, using an LLM, with no manual column mapping required.

Upload → Preview raw data → Confirm → AI maps it → View clean CRM records + skipped rows.

---

## What This Project Does

Real estate leads arrive from many sources, and every source names its columns differently (`Lead Full Name` vs `Contact Email` vs `Phone Number`). This app removes the need to manually remap columns every time:

1. User uploads any CSV — the frontend shows a **raw preview** first (no AI involved yet)
2. User clicks **Confirm** — the file is sent to the backend
3. Backend parses the CSV, batches rows, and sends them to an LLM (Gemini) with instructions to map each row into the fixed CRM schema
4. Backend returns structured JSON — imported records, skipped records (with reasons), and counts
5. Frontend displays imported vs. skipped leads

**Business rules the AI applies automatically:**
- `crm_status` is forced into one of exactly 4 values: `GOOD_LEAD_FOLLOW_UP`, `DID_NOT_CONNECT`, `BAD_LEAD`, `SALE_DONE`
- `data_source` maps to a known list of campaigns (left blank if unsure): `leads_on_demand`, `meridian_tower`, `eden_park`, `varah_swamy`, `sarjapur_plots`
- Extra emails/phone numbers beyond the primary ones are appended into `crm_note` instead of being discarded
- Rows with **neither** an email nor a phone number are skipped (no way to contact that lead)
- `created_at` is always returned in a format parseable by `new Date(created_at)`

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript + Tailwind CSS 3.4 + Framer Motion + lucide-react |
| Backend | Node.js + Express + TypeScript |
| AI | Google Gemini (`gemini-3.5-flash`) via `@google/generative-ai` SDK |
| CSV Parsing | `csv-parse` (backend), `papaparse` (frontend preview) |
| Validation | `zod` |
| Deployment | Frontend → Vercel · Backend → Render / Railway |

---

## Prerequisites

- Node.js `>= 18.0.0`
- npm
- A Google Gemini API key ([Google AI Studio](https://aistudio.google.com/app/apikey))

---

## Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env` and add your Gemini API key (see [Environment Variables](#environment-variables) below).

```bash
npm run dev
```

Backend runs at **http://localhost:5000**.

Verify it's up:
```bash
curl http://localhost:5000/api/health
```

---

## Frontend Setup

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Frontend runs at **http://localhost:3000**.

> Run both `npm install` and `npm run dev` from *inside* the `frontend/` folder itself — not the repo root — otherwise Tailwind's content paths and the API base URL will not resolve correctly.

---

## Running the App

With both servers running:

1. Open `http://localhost:3000`
2. Upload a CSV, or click **"Download a sample file to try"** to grab `sample-leads.csv`
3. Review the raw preview
4. Click **Confirm Import**
5. View mapped CRM records and any skipped rows, with counts

---

## API Reference

### `GET /api/health`
Health check.

```bash
curl http://localhost:5000/api/health
```

### `POST /api/import`
Upload a CSV file for AI-powered mapping.

```bash
curl -X POST http://localhost:5000/api/import -F "file=@sample.csv"
```

**Response shape:**
```json
{
  "success": true,
  "totalRows": 5,
  "totalImported": 4,
  "totalSkipped": 1,
  "records": [ /* CrmRecord[] */ ],
  "skippedRecords": [ { "row": 4, "reason": "No email or mobile number" } ]
}
```

---

## CRM Schema

Each imported record is mapped to:

| Field | Notes |
|---|---|
| `created_at` | Must be parseable by `new Date(created_at)` |
| `name` | |
| `email` | Primary email; extras go into `crm_note` |
| `country_code` | |
| `mobile_without_country_code` | Primary phone; extras go into `crm_note` |
| `company` | |
| `city` | |
| `state` | |
| `country` | |
| `lead_owner` | |
| `crm_status` | One of `GOOD_LEAD_FOLLOW_UP`, `DID_NOT_CONNECT`, `BAD_LEAD`, `SALE_DONE` |
| `crm_note` | |
| `data_source` | One of `leads_on_demand`, `meridian_tower`, `eden_park`, `varah_swamy`, `sarjapur_plots`, or blank |
| `possession_time` | |
| `description` | |

---

## Deployment

### Backend → Render / Railway

1. Push the repo to GitHub
2. Create a new **Web Service** on Render (or Railway), pointing at the `backend/` folder as the root directory
3. Build command: `npm install && npm run build`
4. Start command: `npm start`
5. Add all variables from [Environment Variables](#environment-variables) (backend) in the platform's dashboard — set `CORS_ORIGIN` to your deployed frontend URL, not `localhost`
6. Deploy, then note the deployed backend URL (e.g. `https://your-backend.onrender.com`)

A `Dockerfile` is also included in `backend/` if you prefer container-based deployment.

### Frontend → Vercel

1. Import the repo into [Vercel](https://vercel.com/new)
2. Set the project root to `frontend/`
3. Add environment variable `NEXT_PUBLIC_API_BASE_URL` = your deployed backend URL + `/api` (e.g. `https://your-backend.onrender.com/api`)
4. Deploy

### Post-deploy checklist

- [ ] Backend `CORS_ORIGIN` matches the live frontend URL exactly
- [ ] Frontend `NEXT_PUBLIC_API_BASE_URL` points to the live backend, not `localhost`
- [ ] `GEMINI_API_KEY` is set on the backend host (never exposed to the frontend)
- [ ] Health check (`/api/health`) returns 200 on the deployed backend

---

## Troubleshooting

**Tailwind classes not applying / page looks unstyled:**
- Confirm no duplicate `tailwind.config.js` alongside `tailwind.config.ts`
- Run `npm run dev` from inside `frontend/`, not the repo root
- Delete `.next/` and restart the dev server, then check in an incognito window
- Check the loaded CSS file in DevTools → Network → CSS: if you see literal `@tailwind base;` text instead of expanded CSS rules, PostCSS isn't invoking the Tailwind plugin — kill any stale `node` processes and restart

**Gemini errors:**
- Confirm `GEMINI_API_KEY` is set and valid
- `gemini-1.5-flash` and `gemini-2.0-flash` were shut down mid-2026 — use `gemini-3.5-flash`

**CORS errors in the browser console:**
- Ensure `CORS_ORIGIN` in `backend/.env` exactly matches the frontend's URL, including protocol and port