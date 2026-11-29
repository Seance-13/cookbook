import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { getProvider } from './ai/index.js';
import { listRecipes, saveRecipe, deleteRecipe } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_DIST = path.join(__dirname, '..', '..', 'client', 'dist');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  const provider = getProvider();
  res.json({ ok: true, provider: provider.name });
});

app.post('/api/recipes/generate', async (req, res) => {
  try {
    const { prompt, servings, cuisine, dietary } = req.body || {};
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ error: 'A "prompt" describing the recipe is required.' });
    }
    const provider = getProvider();
    const recipe = await provider.generateRecipe({
      prompt: prompt.trim(),
      servings: servings ? Number(servings) : undefined,
      cuisine: cuisine ? String(cuisine).trim() : undefined,
      dietary: Array.isArray(dietary) ? dietary.map(String) : undefined,
    });
    res.json({ recipe, provider: provider.name });
  } catch (err) {
    console.error('[generate]', err);
    res.status(502).json({ error: err.message || 'Recipe generation failed.' });
  }
});

app.get('/api/recipes', async (_req, res) => {
  try {
    res.json(await listRecipes());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/recipes', async (req, res) => {
  try {
    const { recipe } = req.body || {};
    if (!recipe || !recipe.title) {
      return res.status(400).json({ error: 'A recipe object with a title is required.' });
    }
    const saved = await saveRecipe(recipe);
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/recipes/:id', async (req, res) => {
  try {
    await deleteRecipe(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve the built React app (production / preview mode).
app.use(express.static(CLIENT_DIST));
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(CLIENT_DIST, 'index.html'), (err) => {
    if (err) res.status(404).send('Client build not found. Run "npm run build" first.');
  });
});

app.listen(PORT, '0.0.0.0', () => {
  const provider = getProvider();
  console.log(`🍳 AI Cookbook server listening on http://0.0.0.0:${PORT}`);
  console.log(`   AI provider: ${provider.name}`);
});
