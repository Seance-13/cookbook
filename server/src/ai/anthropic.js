import { recipeJsonSchema, RECIPE_SYSTEM_PROMPT, buildUserPrompt, validateRecipe } from '../recipeSchema.js';

/**
 * Anthropic provider using the Messages API with tool use for structured output.
 * No SDK dependency — just fetch.
 */
export function anthropicProvider(apiKey, model) {
  const baseUrl = (process.env.AI_BASE_URL || 'https://api.anthropic.com').replace(/\/$/, '');
  return {
    name: 'anthropic',
    async generateRecipe(params) {
      const res = await fetch(`${baseUrl}/v1/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 2000,
          system: RECIPE_SYSTEM_PROMPT,
          tools: [
            {
              name: 'emit_recipe',
              description: 'Return the recipe in the required structured JSON format.',
              input_schema: recipeJsonSchema,
            },
          ],
          tool_choice: { type: 'tool', name: 'emit_recipe' },
          messages: [{ role: 'user', content: buildUserPrompt(params) }],
        }),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Anthropic request failed (${res.status}): ${text.slice(0, 300)}`);
      }

      const data = await res.json();
      const toolUse = (data?.content || []).find((c) => c.type === 'tool_use');
      if (!toolUse) throw new Error('Anthropic did not return a structured recipe.');
      return validateRecipe(toolUse.input);
    },
  };
}
