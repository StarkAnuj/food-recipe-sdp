# Culinary Lens v2 - Comprehensive Project Report

## 1. Executive Summary

Culinary Lens v2 is a frontend-only React 19 + TypeScript application that generates recipes from detected or manually entered ingredients.

The application now supports:
- Online AI-assisted mode with hybrid static + AI recipe synthesis
- Offline Manual Mode with local static recipe generation only
- Saved recipe persistence and retrieval
- Goal-driven re-synthesis on the recipe screen

This document reflects the currently implemented code behavior.

## 2. Recent Functional Updates

### 2.1 Offline Manual Mode

Implemented in a dedicated workflow step to keep online and offline paths isolated.

Key behavior:
- User can manually switch to offline mode from landing/error actions.
- App auto-switches when browser goes offline or online synthesis fails.
- Manual ingredient entry drives recipe generation from local static dataset.
- Offline path does not call Gemini or Hugging Face endpoints.
- Offline recipe screen shows offline state and hides nutrition-goal controls.

### 2.2 Offline Nutrition Estimation Fix

Issue fixed: offline recipes previously produced zeroed macro charts.

Current behavior:
- Offline engine estimates macros from a local ingredient macro table.
- Ingredient amount parsing supports common units and fractional amounts.
- Aggregated calories/protein/carbs/fat are returned per recipe.

### 2.3 Goal-Aware Recipe Re-synthesis Fix

Issue fixed: changing goal could appear to return unchanged static-heavy results.

Current behavior:
- Goal changes trigger immediate re-synthesis.
- Static candidates are now prioritized with goal-fit scoring when goal is not `NONE`.
- Goal effect is applied in hybrid ranking rather than UI-only state changes.

### 2.4 Saved Recipes

Implemented local save/browse/delete flow:
- Recipes can be saved from recipe selection UI.
- Saved recipes are stored in localStorage and available from landing page.
- Users can open saved recipes directly in cooking mode.

## 3. Technology Stack

### 3.1 Runtime and Build
- Node.js + npm
- Vite `^6.2.0`
- TypeScript `~5.8.2`

### 3.2 Frontend
- React `^19.2.4`
- React DOM `^19.2.4`
- Lucide React `^0.571.0`

### 3.3 AI Integration
- `@google/genai` `^1.41.0`
- Hugging Face inference endpoint for stage-1 detection

### 3.4 Build/Env Configuration
- Dev host: `0.0.0.0`
- Dev port: `3000`
- `GEMINI_API_KEY` is injected into:
  - `process.env.API_KEY`
  - `process.env.GEMINI_API_KEY`

## 4. Architecture Overview

The system is a client-side SPA with orchestrated workflow state in `App.tsx`.

Primary paths:
- Online path:
  - image capture/upload
  - stage-1 detection
  - Gemini enrichment + privacy guardrail
  - hybrid recipe synthesis
- Offline path:
  - manual ingredient input
  - static recipe matching and local nutrition estimation

Persistence:
- Inventory, API flags, and saved recipes in localStorage.

## 5. Workflow Steps

Current workflow enum includes:
- `LANDING`
- `SCAN`
- `PROCESSING`
- `PERCEPTION`
- `INGREDIENTS`
- `OFFLINE_MANUAL`
- `RECIPES`
- `SAVED_RECIPES`
- `COOKING`
- `POST_COMPLETION`
- `API_CONFIG`

## 6. End-to-End Online Flow

1. User opens landing page.
2. User configures API key or proceeds if already configured.
3. User captures/uploads image.
4. App runs vision processing:
   - Hugging Face detection attempt
   - Gemini enrichment + `humanDetected` guardrail
5. User verifies ingredient list and selects cuisine.
6. App runs hybrid synthesis with selected goal.
7. User selects recipe and enters cooking mode.
8. On completion, used ingredient IDs are deducted from inventory.

## 7. End-to-End Offline Flow

1. User manually switches to offline mode, or app auto-falls back.
2. Offline manual screen collects ingredient names and cuisine.
3. Offline engine ranks static recipes by ingredient overlap.
4. Top three local matches are shown.
5. User can cook selected recipe without online synthesis dependency.

## 8. Hybrid Synthesis Rules

Given verified ingredients + cuisine + goal:

1. Filter static recipes by cuisine.
2. Score overlap on non-missing core ingredients.
3. Apply fuzzy matching and threshold (`30%`).
4. Goal-aware sort for static candidates when goal is active.
5. Compose output:
   - `>=2` static matches: `2 static + 1 AI`
   - `1` static match: `1 static + 2 AI`
   - `0` static matches: `3 AI`
6. If online AI unavailable: return up to `3` static matches.

## 9. Key Modules

- `App.tsx`
  - workflow router, online/offline transitions, state persistence
- `services/visionEngine.ts`
  - image pipeline, guardrail, hybrid synthesis, goal-aware static ordering
- `services/offlineRecipeEngine.ts`
  - offline matching and nutrition estimation
- `services/recipeStorageService.ts`
  - saved recipe CRUD in localStorage
- `components/OfflineManualMode.tsx`
  - manual ingredient entry experience
- `components/RecipeSelector.tsx`
  - recipe cards, goal controls, offline presentation behavior
- `components/SavedRecipes.tsx`
  - saved recipe browsing and selection

## 10. Data Persistence

localStorage keys currently used:
- `culinarylens_api_key`
- `culinarylens_api_key_configured`
- `culinarylens_inventory`
- `culinarylens_saved_recipes`

## 11. Security and Privacy

- Human detection guardrail blocks processing when people are visible.
- No dedicated backend datastore exists in this repository.
- API key is client-side and should be handled only in trusted environments.
- Offline mode avoids external model calls by design.

## 12. Build and Run

- `npm run dev`
- `npm run build`
- `npm run preview`

## 13. Current Constraints and Limitations

- AI quality and latency depend on external services in online mode.
- Static recipe quality depends on dataset breadth and ingredient naming.
- localStorage persistence is scoped to browser/device.
- Bundle-size warnings may still appear in production builds.

## 14. Requirements Snapshot

### 14.1 Functional Requirements
- FR-1: Camera capture and upload support.
- FR-2: Human-detection guardrail before recipe flow.
- FR-3: Ingredient verification/editing before synthesis.
- FR-4: Cuisine and goal-based synthesis controls.
- FR-5: Hybrid static + AI recipe composition.
- FR-6: Offline Manual Mode with isolated static generation.
- FR-7: Saved recipe persistence and retrieval.
- FR-8: Cooking flow with step navigation and narration option.
- FR-9: Inventory reduction after completion.

### 14.2 Non-Functional Requirements
- NFR-1: Graceful degradation under network/API failures.
- NFR-2: Reduced online token usage via static-first strategy.
- NFR-3: Stable UX across online/offline transitions.
- NFR-4: Strong typing via shared domain models in `types.ts`.

## 15. Future Enhancements

- Expand static dataset and synonym normalization.
- Add stronger retry/backoff policies for online calls.
- Add optional strict goal-constrained ranking mode.
- Add export/import for inventory and saved recipes.

## 16. Flow Diagrams

### 16.1 Primary Workflow

```mermaid
flowchart TD
  A[Landing] --> B{Online or Offline}
  B -->|Online| C[Scan or Upload]
  C --> D[Detection and Enrichment]
  D --> E{Human Detected?}
  E -->|Yes| F[Block and Rescan]
  E -->|No| G[Ingredient Verification]
  G --> H[Hybrid Synthesis]
  H --> I[Recipe Selection]
  I --> J[Cooking]
  J --> K[Post Completion]
  B -->|Offline| L[Offline Manual Input]
  L --> M[Static Matching Top 3]
  M --> I
```

### 16.2 Hybrid Composition

```mermaid
flowchart TD
  A[Ingredients + Cuisine + Goal] --> B[Filter static recipes by cuisine]
  B --> C[Score overlap on core ingredients]
  C --> D[Goal-aware prioritization]
  D --> E{Static matches count}
  E -->|0| F[3 AI recipes]
  E -->|1| G[1 static + 2 AI]
  E -->|2+| H[2 static + 1 AI]
  F --> I[Render]
  G --> I
  H --> I
  I --> J[Goal change triggers re-synthesis]
```
