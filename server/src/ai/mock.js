import { validateRecipe } from '../recipeSchema.js';

/**
 * Built-in mock generator. Used when no AI provider/key is configured, so the
 * app is fully functional out of the box. It incorporates the user's prompt to
 * feel responsive and always emits a valid, timer-rich recipe.
 */
export const mockProvider = {
  name: 'mock',
  async generateRecipe(params) {
    const dish = extractDish(params.prompt);
    const servings = params.servings || 4;
    const dietNote = params.dietary && params.dietary.length
      ? ` (${params.dietary.join(', ')})`
      : '';
    const cuisine = params.cuisine || 'home-style';

    const recipe = {
      title: `${capitalize(dish)}${dietNote}`,
      description: `A warm, ${cuisine} take on ${dish}, built for ${servings} ${
        servings === 1 ? 'serving' : 'servings'
      }. Timed steps keep you on track from prep to plate.`,
      cuisine,
      servings,
      difficulty: 'medium',
      total_time_minutes: 45,
      tags: [cuisine, 'weeknight', ...(params.dietary || []), 'mock'],
      ingredients: [
        { name: `${dish} base`, quantity: servings * 120, unit: 'g', note: 'main component' },
        { name: 'Olive oil', quantity: 2, unit: 'tbsp', note: '' },
        { name: 'Onion', quantity: Math.max(1, Math.round(servings / 2)), unit: 'whole', note: 'finely diced' },
        { name: 'Garlic', quantity: servings, unit: 'clove', note: 'minced' },
        { name: 'Vegetable stock', quantity: servings * 100, unit: 'ml', note: '' },
        { name: 'Salt', quantity: 1, unit: 'tsp', note: 'to taste' },
        { name: 'Black pepper', quantity: 0, unit: '', note: 'to taste' },
        { name: 'Fresh herbs', quantity: 1, unit: 'tbsp', note: 'chopped, for finishing' },
      ],
      steps: [
        {
          step: 1,
          instruction: `Prep the ${dish}: dice the onion and mince the garlic. Measure out all remaining ingredients so cooking is uninterrupted.`,
          duration_seconds: null,
          timer_label: null,
        },
        {
          step: 2,
          instruction: 'Warm the olive oil in a heavy pan over medium heat. Add the onion and cook until soft and translucent.',
          duration_seconds: 300,
          timer_label: 'Soften onion',
        },
        {
          step: 3,
          instruction: 'Add the garlic and cook briefly until fragrant, then add the base component and stir to coat.',
          duration_seconds: 60,
          timer_label: 'Toast',
        },
        {
          step: 4,
          instruction: 'Pour in the vegetable stock, season with salt and pepper, and bring to a gentle simmer. Let it bubble and thicken.',
          duration_seconds: 1200,
          timer_label: 'Simmer',
        },
        {
          step: 5,
          instruction: 'Taste and adjust seasoning. Rest off the heat so the flavors settle, then finish with fresh herbs before serving.',
          duration_seconds: 180,
          timer_label: 'Rest',
        },
      ],
      tips: [
        'Mise en place first — having everything measured makes the timed steps stress-free.',
        'Taste at step 4 and add acid (lemon or vinegar) if it tastes flat.',
        'Double the batch and freeze half for a future weeknight.',
      ],
    };

    // Validate so the mock can never drift from the contract.
    return validateRecipe(recipe);
  },
};

function extractDish(prompt) {
  if (!prompt) return 'a delicious dish';
  const cleaned = prompt.trim().replace(/\.$/, '');
  const lower = cleaned.toLowerCase();
  const lead = ['make', 'cook', 'prepare', 'recipe for', 'a recipe for', 'i want', 'i would like', 'please make'];
  for (const l of lead) {
    if (lower.startsWith(l + ' ')) return capitalize(cleaned.slice(l.length + 1));
  }
  return capitalize(cleaned);
}

function capitalize(s) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
