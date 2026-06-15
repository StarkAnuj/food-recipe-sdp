# Culinary Lens v2 - Features, Architecture, and Flow Guide

## 1. Project Overview

Culinary Lens v2 is a frontend-first intelligent cooking assistant. It accepts ingredient input from camera/upload (online flow) or manual entry (offline flow), then produces recipe suggestions and guided cooking steps.

The system combines:
- Rich interactive frontend (React + TypeScript)
- Service-layer orchestration for data/model calls
- External AI models for perception and synthesis
- Local static intelligence for offline reliability

---

## 2. Complete Feature List (Major -> Minor)

## 2.1 Major Features

### A) Perception Engine (Image -> Structured Ingredients)
- Camera capture and image upload support
- Stage-1 object detection from Hugging Face model
- Stage-2 AI enrichment using Gemini (labels, category, aromatic profile, nutritional estimates)
- Human-detection guardrail (`humanDetected`) to block non-food scans for privacy safety
- Detection confidence visualization with bounding boxes
- Perception map with spatial overlays and aggregate confidence metrics

### B) Synthesis Engine (Ingredients -> Recipes)
- Hybrid static + AI strategy to reduce latency and API dependence
- Static matching by cuisine + core-ingredient overlap + fuzzy token matching
- Goal-aware re-synthesis from recipe page (`ALL`, `LOW CALORIE`, `HIGH PROTEIN`, `LOW CARB`, `BALANCED`)
- Intelligent output composition:
  - 2 static + 1 AI if 2 or more static matches
  - 1 static + 2 AI if exactly 1 static match
  - 3 AI if no static match
- Automatic static fallback when online AI is unavailable

### C) Offline Manual Mode (Isolated from Online AI)
- Separate dedicated page and workflow state
- Manual ingredient add/remove list
- Cuisine selection
- Top-3 local static recipe suggestions
- No external model/API calls in this mode
- Offline banner indicators in offline screens

### D) Cooking and Completion System
- Step-by-step guided cooking mode
- Step progress tracking
- Optional narration via browser speech synthesis
- Completion analytics card with macro distribution chart
- Inventory reduction using `usedIngredientIds`

### E) Persistence and Session Experience
- Inventory persistence in localStorage
- API key configuration persistence
- Saved recipe persistence (save, list, delete, clear)
- Continue-from-inventory flow from landing page

## 2.2 Medium Features
- Manual ingredient add/edit behavior in manifest page
- Missing ingredient links for shopping
- Multiple recipe-image fallback sources in online mode
- Deterministic local fallback image in offline mode
- Runtime error banner with one-click switch to offline mode

## 2.3 Minor Features and UX Enhancements
- Confidence color coding per ingredient
- Animated processing screen with status text
- Glassmorphism visual layer and gradient depth
- Quick action buttons on landing page (scan, upload, saved recipes, offline mode)
- Dedicated controls in post-completion state (resume, add input, reset)

---

## 3. Deep Dive: Perception, Synthesis, and UI/UX

## 3.1 Perception (Core Intelligence Stage)

Perception is not only detection, it is a two-step verification system:
1. Stage-1 detector provides initial object candidates and coordinates.
2. Gemini validates/refines items and enriches ingredient metadata.

Why this is strong:
- Reduces dependence on one detector type.
- Produces richer ingredient objects for downstream synthesis.
- Enforces privacy via human-detection blocking before recipe generation.

Perception outputs used downstream:
- `ingredients[]` for manifest and synthesis
- `detections[]` for visual overlays
- `humanDetected` guardrail for workflow control

## 3.2 Synthesis (Recipe Intelligence Stage)

Synthesis uses a pragmatic hybrid strategy:
- Static-first evaluation for speed and resilience
- AI generation for novelty and broader coverage

Key design strengths:
- Faster first response when static recipes match
- Lower API usage in common cases
- Degrades gracefully to static-only during failures/offline conditions
- Goal-based ranking influences static candidates when goals are selected

## 3.3 UI/UX (Interaction and Cognitive Load)

UI/UX prioritizes guided flow, low friction, and immediate fallback options:
- Every major state is a focused page-like view.
- High-risk operations (API, network) always have user-visible fallback pathways.
- Offline mode has explicit visual labeling to set expectations.
- Perception and synthesis views expose confidence, metadata, and decisions.
- Cooking mode reduces distractions with single-step focus and progress context.

UX philosophy implemented:
- Progressive disclosure (simple actions first, details later)
- Operational transparency (status, confidence, offline banners)
- Recovery-first behavior (rescan, back navigation, offline switch)

---

## 4. How the Project Works (End-to-End)

## 4.1 Online Path
1. User lands on home screen.
2. User configures API key if needed.
3. User scans/uploads image.
4. Processing starts.
5. Perception map displays detections and summary.
6. User verifies ingredients and picks cuisine.
7. User runs synthesis.
8. Recipe intelligence screen shows candidates.
9. User can change nutritional goal to re-synthesize.
10. User enters cooking mode and completes steps.
11. Post-completion screen displays macros and next actions.

## 4.2 Offline Path
1. User taps offline mode, or app auto-falls back due to network/API failure.
2. User manually enters ingredients and selects cuisine.
3. Offline engine computes top static matches.
4. Recipes shown with offline indicator.
5. User continues to cooking mode and completion flow.

---

## 5. Tech Stack Used and Why (Compared to Alternatives)

## 5.1 Frontend Framework: React 19 + React DOM
Used for:
- Component-based page/state rendering
- Fast updates for dynamic UI (perception overlays, recipe cards, steps)

Why chosen over alternatives:
- Strong ecosystem and maturity for SPA patterns
- Easier composability than larger opinionated frameworks
- Lower adoption friction versus Angular for this project scope

## 5.2 Language: TypeScript
Used for:
- Strict domain models (`Ingredient`, `Recipe`, workflow enums)
- Safer refactors during feature growth

Why chosen over plain JavaScript:
- Compile-time type safety for AI response mapping and UI state transitions
- Better maintainability and editor tooling

## 5.3 Build Tool: Vite
Used for:
- Development server
- Production bundling
- Environment injection

Why chosen over older bundler setups:
- Fast startup and hot reload
- Minimal config complexity
- Better developer experience than legacy CRA/Webpack defaults

## 5.4 AI SDK: `@google/genai`
Used for:
- Gemini model calls for perception enrichment and recipe generation

Why chosen over raw REST calls:
- Typed client interface and cleaner integration
- Reduced boilerplate and safer request handling

## 5.5 Local Persistence: Browser localStorage
Used for:
- Inventory, API key flags, saved recipes

Why chosen over database/backend for this version:
- Zero backend ops cost
- Simpler offline-friendly prototype behavior
- Adequate for single-device user state

## 5.6 Icons and UI Utilities: `lucide-react` + CSS utility classes
Used for:
- Consistent iconography and visual hierarchy
- Rapid styling iteration

Why chosen over heavier UI libraries:
- Lightweight footprint
- Flexible custom visual language without strict theme constraints

---

## 6. Models Used (Exact Names) and Why

### 6.1 Hugging Face Detection Model
- Model endpoint: `valentina/food-object-detection`
- Role: initial food-object detection and bounding boxes
- Why: specialized detection baseline for spatial localization

### 6.2 Gemini Vision/Reasoning Model
- Model: `gemini-3-flash-preview`
- Role:
  - key validation ping
  - perception enrichment JSON output
  - recipe synthesis generation
- Why:
  - Fast multimodal reasoning
  - Structured JSON generation capability
  - Good latency-quality balance for interactive UX

### 6.3 Gemini TTS Model (available in service layer)
- Model: `gemini-2.5-flash-preview-tts`
- Role: generated speech audio output path
- Why: enables hands-free cooking interaction support

### 6.4 Browser Narration Runtime
- Engine: `window.speechSynthesis`
- Role: in-cooking step narration in current UI flow
- Why: immediate browser-native speech support without external round-trip

---

## 7. Frontend, Backend, and AI Integration

Note: This project is frontend-only in repository architecture, so "backend" behavior is implemented as a service orchestration layer inside the client app plus external AI endpoints.

## 7.1 Integration Layers
- Frontend layer:
  - React pages/components for user interaction and rendering
- Service orchestration layer (client-side backend-equivalent):
  - `VisionEngine`, `OfflineRecipeEngine`, storage service
- External AI/model layer:
  - Hugging Face detection endpoint
  - Gemini APIs for enrichment/synthesis
- Local intelligence layer:
  - `staticRecipes.ts` and offline ranking logic

## 7.2 Integration Data Flow
- Frontend captures user input
- Service layer normalizes/transforms payloads
- AI endpoints return structured data
- Service layer merges AI/static outputs into `Recipe` models
- Frontend renders and persists state

---

## 8. Flowchart of Working

```mermaid
flowchart TD
  A[Landing Page] --> B{Mode Selection}
  B -->|Online Scan/Upload| C[CameraScan or Upload]
  C --> D[ProcessingScreen]
  D --> E[VisionEngine: Detection + Enrichment]
  E --> F{Human Detected?}
  F -->|Yes| G[Block and Prompt Rescan]
  F -->|No| H[PerceptionMap]
  H --> I[IngredientList]
  I --> J[Hybrid Synthesis]
  J --> K[RecipeSelector]
  K --> L[CookingMode]
  L --> M[PostCompletion]
  M --> N{Next Action}
  N -->|Continue Inventory| I
  N -->|Add New Input| C
  N -->|Restart| A

  B -->|Offline Manual| O[OfflineManualMode]
  O --> P[OfflineRecipeEngine]
  P --> K

  A --> Q[SavedRecipes]
  Q --> L

  A --> R[APIConfiguration]
  R --> A
```

---

## 9. How Each Page Is Connected

Page transitions are controlled by workflow state in `App.tsx`.

## 9.1 Primary Page Graph
- Landing Page
  - -> API Configuration
  - -> Camera Scan
  - -> Ingredient List (continue existing inventory)
  - -> Saved Recipes
  - -> Offline Manual Mode
- API Configuration
  - -> Landing Page
- Camera Scan
  - -> Processing
  - -> Landing Page (back)
- Processing
  - -> Perception Map (on success)
  - -> Offline Manual Mode (on failure/offline)
- Perception Map
  - -> Ingredient List
  - -> Camera Scan (rescan)
- Ingredient List
  - -> Processing (synthesis)
  - -> Landing Page (back)
- Offline Manual Mode
  - -> Recipe Selector
  - -> Landing Page (back)
- Recipe Selector
  - -> Cooking Mode
  - -> Ingredient List (online back)
  - -> Offline Manual Mode (offline back)
- Saved Recipes
  - -> Cooking Mode (open saved recipe)
  - -> Landing Page (back)
- Cooking Mode
  - -> Recipe Selector (back)
  - -> Post Completion (complete)
- Post Completion
  - -> Ingredient List (continue)
  - -> Camera Scan (add new input)
  - -> Landing Page (restart)

## 9.2 Error/Recovery Connections
- Any critical online failure can trigger:
  - error banner + switch to offline action
- Browser offline event triggers:
  - direct transition to Offline Manual Mode

---

## 10. Why This Architecture Works

- It isolates reliability concerns (offline/static flow) from innovation concerns (AI flow).
- It keeps UX continuous even when external services fail.
- It uses typed contracts to safely bridge AI outputs and UI rendering.
- It scales incrementally: more static recipes, better ranking, or optional backend can be added without redesigning core page flow.

---

## 11. File-Level Pointers (for quick reference)

- Orchestration: `App.tsx`
- Online AI pipeline: `services/visionEngine.ts`
- Offline pipeline: `services/offlineRecipeEngine.ts`
- Saved recipes persistence: `services/recipeStorageService.ts`
- Landing/UI entry: `components/LandingPage.tsx`
- Perception page: `components/PerceptionMap.tsx`
- Manifest page: `components/IngredientList.tsx`
- Recipe page: `components/RecipeSelector.tsx`
- Offline manual page: `components/OfflineManualMode.tsx`
- Cooking page: `components/CookingMode.tsx`
- Completion page: `components/PostCompletion.tsx`
- Saved recipes page: `components/SavedRecipes.tsx`
- API configuration page: `components/APIConfiguration.tsx`
- Camera capture page: `components/CameraScan.tsx`
- Processing page: `components/ProcessingScreen.tsx`

---

Prepared for: architecture understanding, documentation handoff, and demo/exam reporting.
