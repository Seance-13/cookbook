# 🍳 AI Cookbook

An AI-powered cookbook web app that generates **consistently formatted recipes**
with **built-in step timers** and **auto-scaling ingredients**.

- **Consistent format** — every recipe is locked to a JSON schema (ingredients,
  timed steps, tips, tags), so the UI can always render it the same way.
- **Built-in timers** — any step with a wait time gets its own countdown timer
  (multiple can run at once) that beeps when it's done.
- **Smart scaling** — a servings stepper rescales every ingredient quantity and
  renders friendly fractions (½ cup, 1 ½ tbsp, …).
- **Save your cookbook** — generated recipes persist to a local JSON store.

## How the AI works

Recipe generation is behind a small, swappable provider interface:

| `AI_PROVIDER` | Needs `AI_API_KEY` | Notes |
| --- | --- | --- |
| `mock` (default) | no | Built-in generator, so the app works with zero setup. |
| `openai` | yes | Uses strict structured output (`gpt-4o-mini` by default). |
| `anthropic` | yes | Uses tool-use structured output (`claude-3-5-sonnet-latest` by default). |

If a real provider is selected but the key is missing, the app **falls back to
the mock generator** automatically.

## Project layout

```
cookbook/
├── server/        Express API + AI providers + JSON store
│   └── src/
│       ├── index.js          API routes & static serving
│       ├── recipeSchema.js   The canonical recipe schema (shared by all providers)
│       ├── ai/               provider.js factory, mock.js, openai.js, anthropic.js
│       └── store.js          file-based saved-recipe persistence
└── client/        React + Vite frontend
    └── src/
        ├── App.jsx
        ├── components/       RecipeForm, RecipeCard, IngredientList, StepList, Timer, SavedRecipes
        └── format.js         fraction & time formatting
```

## Getting started

```bash
# 1. install everything (root + server + client via npm workspaces)
npm install

# 2. (optional) configure a real LLM — copy the example and edit
cp server/.env.example server/.env

# 3. run the dev servers (Vite on :5173, API on :3001, proxied)
npm run dev

# 4. or build + run a single production server on :3001
npm run preview
```

Open the preview URL. Type a dish (e.g. *"creamy tomato basil risotto"*), set
servings, and hit **Generate recipe**. Use the servings stepper to scale, and
start the per-step timers while you cook.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/recipes/generate` | Generate a recipe from `{ prompt, servings?, cuisine?, dietary?[] }` |
| `GET` | `/api/recipes` | List saved recipes |
| `POST` | `/api/recipes` | Save a recipe |
| `DELETE` | `/api/recipes/:id` | Delete a saved recipe |
| `GET` | `/api/health` | Provider health check |
