# Culinary Lens v2

Culinary Lens v2 is a React + TypeScript cooking assistant that turns ingredient inputs into actionable recipes.

The app supports two working modes:
- Online AI mode: image detection, ingredient enrichment, and hybrid recipe synthesis.
- Offline manual mode: local ingredient input and static recipe matching with zero external API calls.

## What Is Implemented

- Camera capture and local image upload
- Vision pipeline with privacy guardrail (human detection blocks processing)
- Ingredient verification and cuisine selection
- Hybrid recipe generation:
    - 2 static + 1 AI when 2+ static matches exist
    - 1 static + 2 AI when 1 static match exists
    - 3 AI recipes when no static matches exist
- Nutrition-goal re-synthesis from recipe screen (`ALL`, `LOW CALORIE`, `HIGH PROTEIN`, `LOW CARB`, `BALANCED`)
- Offline Manual Mode:
    - Manual ingredient entry
    - Static dataset recipe generation (top 3 matches)
    - No external model calls
- Automatic offline fallback on network/API failures
- Saved recipes (localStorage)
- Cooking mode with optional speech output
- Post-completion inventory reduction

## Technology Stack

- React 19
- TypeScript 5.8
- Vite 6
- `@google/genai`
- `lucide-react`

## Project Structure

```text
App.tsx
components/
services/
types.ts
staticRecipes.ts
foodDetectionDataset.ts
```

Important modules:
- `services/visionEngine.ts`: online detection/enrichment + hybrid synthesis logic
- `services/offlineRecipeEngine.ts`: offline-only static matching and nutrition estimation
- `services/recipeStorageService.ts`: saved recipe persistence
- `App.tsx`: workflow orchestration and online/offline transitions

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment key for online mode:

Create `.env.local`:

```bash
GEMINI_API_KEY=your_key_here
```

Notes:
- Vite maps `GEMINI_API_KEY` to `process.env.API_KEY` and `process.env.GEMINI_API_KEY`.
- Offline Manual Mode works without this key.

## Run

Development server:

```bash
npm run dev
```

Production build:

```bash
npm run build
```

Preview build:

```bash
npm run preview
```

Default dev host/port from Vite config:
- Host: `0.0.0.0`
- Port: `3000`

## Deploy On Vercel

This project is configured to be Vercel-deployable as a Vite single-page app.

### 1. Push your code to GitHub

Make sure your latest code (including `vercel.json`) is pushed to your repository.

### 2. Import project in Vercel

- Open Vercel dashboard
- Click **Add New Project**
- Import your GitHub repository

Vercel should auto-detect:
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`

### 3. Add environment variable

In Vercel project settings, add:

- `GEMINI_API_KEY` = your_api_key

Then redeploy.

### 4. SPA route handling

The app uses client-side routing. `vercel.json` includes a rewrite to `index.html` so direct URL access (for example `/planner`, `/shopping`, `/profile`) works correctly in production.

## Data Persistence

LocalStorage keys:
- `culinarylens_api_key`
- `culinarylens_api_key_configured`
- `culinarylens_inventory`
- `culinarylens_saved_recipes`

## Behavior Notes

- If the browser goes offline, the app switches to Offline Manual Mode.
- If online processing fails (network/model issues), the app offers offline fallback.
- Offline recipes use static image prompt metadata and avoid external image generation calls.

## Privacy and Security

- No in-project backend database is used.
- User image data is processed client-side with external model APIs only in online mode.
- Human-detection guardrail blocks cooking analysis when people are visible in the image.
- API key is client-side and should only be used in trusted contexts.

## Known Limitations

- Online quality and latency depend on external model availability.
- Static matching quality depends on coverage in `staticRecipes.ts`.
- LocalStorage persistence is browser/device scoped.

## Quick Troubleshooting

- No recipes in offline mode:
    - Add more ingredients or switch cuisine.
- Goal button appears unchanged:
    - Goal now triggers re-synthesis; if ingredient set is small, overlap in top matches can still occur.
- API errors:
    - Confirm `GEMINI_API_KEY` and use Offline Manual Mode as fallback.