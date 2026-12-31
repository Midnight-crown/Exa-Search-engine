# Recipe Search Engine (FastAPI + React)

A clean, pastel-pink Y2K browser-inspired recipe search engine powered by Exa (`exa_py`), FastAPI, and React + Vite.

## Project Structure

- `backend/main.py` — FastAPI API (`/api/search`, `/api/health`) using `exa_py`
- `backend/.env` — Local Exa API key (gitignored)
- `frontend/src/config/brand.js` — Single file to customize your app name, logo, tagline, and searchable platforms
- `frontend/src/styles/theme.css` — Light & dark pastel-pink `#E37383` theme (plus commented `@font-face` ready for your Craft Xmas font file)
- `render.yaml` — Ready-to-use deployment config for single-service hosting

## 1. Add Your Exa API Key

Open `backend/.env` and replace `your_exa_api_key_here` with your real Exa API key:

```env
EXA_API_KEY=your_real_key
CORS_ORIGINS=*
```

## 2. Run Locally

### Terminal 1 — Start the FastAPI Backend

```bash
cd "/Users/pradumnya/Coding projects/ExaSearchEngine"
python3 -m uvicorn backend.main:app --reload --port 8000
```

### Terminal 2 — Install & Start the React Frontend

```bash
cd "/Users/pradumnya/Coding projects/ExaSearchEngine/frontend"
npm install
npm run dev
```

Then open your browser to `localhost:5173`.

## 3. Customize Your Branding & Font

- **Name, tagline, logo, or platforms**: Edit `frontend/src/config/brand.js`.
- **Craft Xmas font**: Place `CraftXmas.ttf` inside `frontend/public/fonts/` and uncomment the `@font-face` block at the top of `frontend/src/styles/theme.css`.

## 4. Deploying Online

- **Single-service deploy (Render / Railway)**: Connect the repo, use `render.yaml` (which builds `frontend/dist` and serves both the API and React UI from FastAPI), and add `EXA_API_KEY` as a secret environment variable.
- **Split deploy (Vercel + Render)**: Deploy `backend/` to Render/Railway, set `CORS_ORIGINS` to your Vercel domain, and set `VITE_API_BASE_URL` in Vercel to your backend URL.
