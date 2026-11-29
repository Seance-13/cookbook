import { readFile, writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const FILE = path.join(DATA_DIR, 'recipes.json');

async function ensure() {
  if (!existsSync(DATA_DIR)) await mkdir(DATA_DIR, { recursive: true });
  if (!existsSync(FILE)) await writeFile(FILE, '[]', 'utf8');
}

async function readAll() {
  await ensure();
  const text = await readFile(FILE, 'utf8');
  try {
    return JSON.parse(text);
  } catch {
    return [];
  }
}

export async function listRecipes() {
  const all = await readAll();
  return all.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function saveRecipe(recipe) {
  const all = await readAll();
  const item = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    recipe,
  };
  all.push(item);
  await writeFile(FILE, JSON.stringify(all, null, 2), 'utf8');
  return item;
}

export async function deleteRecipe(id) {
  const all = await readAll();
  const next = all.filter((r) => r.id !== id);
  await writeFile(FILE, JSON.stringify(next, null, 2), 'utf8');
  return { ok: true };
}
