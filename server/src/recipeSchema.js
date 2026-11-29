import { z } from 'zod';

/**
 * The canonical recipe shape. Every provider (real LLM or mock) must return an
 * object that validates against this schema, which guarantees the frontend can
 * always render a recipe the same way.
 */

export const ingredientSchema = z.object({
  name: z.string().min(1),
  quantity: z.coerce.number().min(0),
  unit: z.string(),
  note: z.string().default(''),
});

export const stepSchema = z.object({
  step: z.coerce.number().int().positive(),
  instruction: z.string().min(1),
  duration_seconds: z.coerce.number().int().min(0).nullable(),
  timer_label: z.string().nullable().default(null),
});

export const recipeSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(''),
  cuisine: z.string().default(''),
  servings: z.coerce.number().int().positive(),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  total_time_minutes: z.coerce.number().min(0).default(0),
  tags: z.array(z.string()).default([]),
  ingredients: z.array(ingredientSchema).min(1),
  steps: z.array(stepSchema).min(1),
  tips: z.array(z.string()).default([]),
});

export function validateRecipe(obj) {
  return recipeSchema.parse(obj);
}

/**
 * JSON Schema used to force structured output from OpenAI (strict) and as the
 * tool input schema for Anthropic. Every field is required so strict mode is happy.
 */
export const recipeJsonSchema = {
  type: 'object',
  additionalProperties: false,
  required: [
    'title',
    'description',
    'cuisine',
    'servings',
    'difficulty',
    'total_time_minutes',
    'tags',
    'ingredients',
    'steps',
    'tips',
  ],
  properties: {
    title: { type: 'string' },
    description: { type: 'string' },
    cuisine: { type: 'string' },
    servings: { type: 'integer', minimum: 1 },
    difficulty: { type: 'string', enum: ['easy', 'medium', 'hard'] },
    total_time_minutes: { type: 'number', minimum: 0 },
    tags: { type: 'array', items: { type: 'string' } },
    ingredients: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'quantity', 'unit', 'note'],
        properties: {
          name: { type: 'string' },
          quantity: { type: 'number', minimum: 0 },
          unit: { type: 'string' },
          note: { type: 'string' },
        },
      },
    },
    steps: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['step', 'instruction', 'duration_seconds', 'timer_label'],
        properties: {
          step: { type: 'integer', minimum: 1 },
          instruction: { type: 'string' },
          duration_seconds: { type: ['integer', 'null'], minimum: 0 },
          timer_label: { type: ['string', 'null'] },
        },
      },
    },
    tips: { type: 'array', items: { type: 'string' } },
  },
};

export const RECIPE_SYSTEM_PROMPT = `You are a professional recipe developer. You produce recipes in a STRICT, consistent JSON structure so they can be rendered by an app that shows interactive timers and auto-scales ingredient quantities.

Rules:
- servings: an integer number of portions the recipe yields.
- ingredients: each has "name", "quantity", "unit", and "note".
  - "quantity" MUST be a NUMBER (never a string, range, or "to taste"). Use decimals like 0.5, 1.5, 2.25. Write the quantity for the requested number of servings so the app can scale it linearly.
  - "unit" is the measurement: "g", "ml", "tbsp", "tsp", "cup", "clove", "whole", or "" if unitless.
  - If something is "to taste", set quantity to 0 and put the note "to taste".
- steps: ordered. Each has "step" (1-based integer), "instruction" (clear, imperative), "duration_seconds" (integer seconds of waiting the app should run a timer for; use null if no timed wait), and "timer_label" (short label like "Simmer", "Bake", "Rest", or null if no timer).
  - Prefer realistic durations in seconds, e.g. 600 = 10 min, 1800 = 30 min.
- total_time_minutes: total time in minutes (number).
- difficulty: one of "easy", "medium", "hard".
- tags: array of short lowercase keywords (cuisine, diet, meal type).
- tips: a few short, genuinely helpful tips.
- Always include at least 3 ingredients and 3 steps unless the request makes it impossible.
- Be faithful to the user's request (dish, cuisine, dietary needs, servings). Return only the recipe object.`;

export function buildUserPrompt({ prompt, servings, cuisine, dietary }) {
  const lines = [];
  lines.push(`Create a recipe for: ${prompt || 'a tasty meal'}.`);
  if (servings) lines.push(`Target servings: ${servings}.`);
  if (cuisine) lines.push(`Cuisine style: ${cuisine}.`);
  if (dietary && dietary.length) lines.push(`Dietary requirements: ${dietary.join(', ')}.`);
  lines.push('Return the recipe as the required structured JSON object.');
  return lines.join('\n');
}
