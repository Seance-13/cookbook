// Helpers for displaying quantities and durations in a natural, cooked-from-a-book way.

const GLYPHS = [
  [1 / 8, '⅛'],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [3 / 8, '⅜'],
  [1 / 2, '½'],
  [5 / 8, '⅝'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
  [7 / 8, '⅞'],
];

/**
 * Render a numeric quantity with friendly unicode fractions when close to a
 * common fraction, otherwise a clean decimal (e.g. 0.5 -> "½", 1.5 -> "1 ½",
 * 1.27 -> "1.27").
 */
export function formatQuantity(q) {
  if (q == null || Number.isNaN(q)) return '';
  const r = Math.round(q * 1000) / 1000;
  if (r === 0) return '0';

  const whole = Math.floor(r + 1e-9);
  const frac = r - whole;

  let best = null;
  let bestDiff = 1;
  for (const [value, glyph] of GLYPHS) {
    const diff = Math.abs(frac - value);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = glyph;
    }
  }

  // If no common fraction is close enough, fall back to a rounded decimal.
  if (bestDiff > 0.035) {
    const dec = Math.round(r * 100) / 100;
    return String(dec);
  }

  if (whole === 0) return best;
  if (!best) return String(whole);
  return `${whole} ${best}`;
}

/** Seconds -> "M:SS" (or "H:MM:SS" for long timers). */
export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (hours > 0) return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  return `${minutes}:${pad(seconds)}`;
}

/** Human-friendly duration, e.g. "1 h 20 min" or "45 sec". */
export function humanDuration(seconds) {
  if (seconds == null) return '';
  const s = Math.round(seconds);
  if (s < 60) return `${s} sec`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem ? `${h} h ${rem} min` : `${h} h`;
}

// Full-word unit forms so output reads like prose. Canonical short forms used
// in the data are expanded here at display time, keeping the stored recipe
// compact and machine-friendly.
const UNIT_FORMS = {
  g: ['gram', 'grams'],
  gram: ['gram', 'grams'],
  grams: ['gram', 'grams'],
  kg: ['kilogram', 'kilograms'],
  mg: ['milligram', 'milligrams'],
  ml: ['milliliter', 'milliliters'],
  milliliter: ['milliliter', 'milliliters'],
  milliliters: ['milliliter', 'milliliters'],
  l: ['liter', 'liters'],
  liter: ['liter', 'liters'],
  liters: ['liter', 'liters'],
  tbsp: ['tablespoon', 'tablespoons'],
  tablespoon: ['tablespoon', 'tablespoons'],
  tablespoons: ['tablespoon', 'tablespoons'],
  tsp: ['teaspoon', 'teaspoons'],
  teaspoon: ['teaspoon', 'teaspoons'],
  teaspoons: ['teaspoon', 'teaspoons'],
  cup: ['cup', 'cups'],
  cups: ['cup', 'cups'],
  clove: ['clove', 'cloves'],
  cloves: ['clove', 'cloves'],
  pinch: ['pinch', 'pinches'],
  pinches: ['pinch', 'pinches'],
  can: ['can', 'cans'],
  cans: ['can', 'cans'],
  slice: ['slice', 'slices'],
  slices: ['slice', 'slices'],
  stick: ['stick', 'sticks'],
  sticks: ['stick', 'sticks'],
  lb: ['pound', 'pounds'],
  pound: ['pound', 'pounds'],
  pounds: ['pound', 'pounds'],
  oz: ['ounce', 'ounces'],
  ounce: ['ounce', 'ounces'],
  ounces: ['ounce', 'ounces'],
};

// Units that really mean "count the item itself" (e.g. 2 onions, 3 eggs).
const COUNT_UNITS = new Set(['', 'whole', null, undefined]);

function pluralizeWord(w) {
  const lower = w.toLowerCase();
  if (/(s|x|z|ch|sh)$/.test(lower)) return w + 'es';
  if (/[^aeiou]y$/.test(lower)) return w.slice(0, -1) + 'ies';
  return w + 's';
}

function pluralizeNoun(name, qty) {
  if (qty === 1) return name;
  const trimmed = name.trim();
  if (/s$/i.test(trimmed)) return name; // already plural
  const parts = trimmed.split(' ');
  parts[parts.length - 1] = pluralizeWord(parts[parts.length - 1]);
  return parts.join(' ');
}

function unitForm(unit, qty) {
  const forms = UNIT_FORMS[(unit || '').toLowerCase()];
  if (!forms) return unit; // unknown unit shown as-is
  return qty === 1 ? forms[0] : forms[1];
}

/**
 * Turn a raw ingredient (with a possibly-scaled quantity) into natural display
 * text. Returns { quantity, name } where `quantity` may be empty (for
 * "to taste" / zero-quantity items) and `name` already includes any note.
 *
 * Examples (scale = 1):
 *   { name:'Onion', quantity:2, unit:'whole' }      -> { '2', 'onions' }
 *   { name:'Garlic', quantity:4, unit:'clove' }      -> { '4 cloves', 'Garlic' }
 *   { name:'Olive oil', quantity:2, unit:'tbsp' }    -> { '2 tablespoons', 'Olive oil' }
 *   { name:'Salt', quantity:0, unit:'tsp', note:'to taste' } -> { '', 'Salt, to taste' }
 */
export function formatIngredient(ingredient, scale = 1) {
  const qty = (Number(ingredient.quantity) || 0) * scale;
  const unit = ingredient.unit || '';
  const note = ingredient.note ? `, ${ingredient.note}` : '';

  // "To taste" / zero-quantity items: no number, just the name + note.
  if (qty <= 0) {
    return { quantity: '', name: `${ingredient.name}${note}` };
  }

  // Count items: the ingredient name carries the plural (e.g. "2 onions").
  if (COUNT_UNITS.has(unit)) {
    return { quantity: formatQuantity(qty), name: `${pluralizeNoun(ingredient.name, qty)}${note}` };
  }

  const u = unitForm(unit, qty);
  return { quantity: `${formatQuantity(qty)} ${u}`, name: `${ingredient.name}${note}` };
}
