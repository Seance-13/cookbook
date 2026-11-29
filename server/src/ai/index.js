import { mockProvider } from './mock.js';
import { openaiProvider } from './openai.js';
import { anthropicProvider } from './anthropic.js';

/**
 * Returns the configured AI provider. Falls back to the mock generator when no
 * real provider is configured or a required API key is missing, so the app
 * always works.
 */
export function getProvider() {
  const provider = (process.env.AI_PROVIDER || 'mock').toLowerCase();
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;

  if (provider === 'openai' && apiKey) {
    return openaiProvider(apiKey, model || 'gpt-4o-mini');
  }
  if (provider === 'anthropic' && apiKey) {
    return anthropicProvider(apiKey, model || 'claude-3-5-sonnet-latest');
  }

  if (provider !== 'mock' && provider !== '') {
    console.warn(`[ai] Unknown provider "${provider}" or missing API key — using mock provider.`);
  }
  return mockProvider;
}

export { mockProvider };
