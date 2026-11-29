const BASE = '/api';

export async function generateRecipe(payload) {
  const res = await fetch(`${BASE}/recipes/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Recipe generation failed.');
  }
  return res.json();
}

export async function listRecipes() {
  const res = await fetch(`${BASE}/recipes`);
  if (!res.ok) throw new Error('Could not load saved recipes.');
  return res.json();
}

export async function saveRecipe(recipe) {
  const res = await fetch(`${BASE}/recipes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipe }),
  });
  if (!res.ok) throw new Error('Could not save recipe.');
  return res.json();
}

export async function deleteRecipe(id) {
  const res = await fetch(`${BASE}/recipes/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Could not delete recipe.');
  return res.json();
}
