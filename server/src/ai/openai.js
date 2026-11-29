import { recipeJsonSchema, RECIPE_SYSTEM_PROMPT, buildUserPrompt, validateRecipe } from '../recipeSchema.js';

/**
 * OpenAI provider using the chat completions API with strict structured output.
 * No SDK dependency — just fetch. Works with any OpenAI-compatible endpoint via
 * the AI_BASE_URL env var.
 */
export function openaiProvider(apiKey, model) {
  const baseUrl = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  return {
    name: 'openai',
    async generateRecipe(params) {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: RECIPE_SYSTEM_PROMPT },
            { role: 'user', content: buildUserPrompt(params) },
          ],
          response_format: {
            type: 'json_schema',
            json_schema: { name: 'recipe', schema: recipeJsonSchema, strict: true },
          },
          temperature: 0.7,
        }),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`OpenAI request failed (${res.status}): ${text.slice(0, 300)}`);
      }

      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content;
      if (!content) throw new Error('OpenAI returned an empty response.');
      const obj = JSON.parse(content);
      return validateRecipe(obj);
    },
  };
}
