import { useState } from 'react';

const DIET_OPTIONS = ['vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'low-carb', 'high-protein'];

export default function RecipeForm({ onGenerate, loading }) {
  const [prompt, setPrompt] = useState('');
  const [servings, setServings] = useState(4);
  const [cuisine, setCuisine] = useState('');
  const [dietary, setDietary] = useState([]);

  function toggleDiet(tag) {
    setDietary((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function submit(e) {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    onGenerate({
      prompt: prompt.trim(),
      servings: Number(servings),
      cuisine: cuisine.trim(),
      dietary,
    });
  }

  return (
    <form className="recipe-form" onSubmit={submit}>
      <label className="field">
        <span className="field__label">What do you want to cook?</span>
        <textarea
          className="field__input"
          rows={3}
          placeholder="e.g. a creamy tomato basil risotto, or 'healthy chicken tacos'"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </label>

      <div className="field-row">
        <label className="field field--inline">
          <span className="field__label">Servings</span>
          <input
            className="field__input"
            type="number"
            min={1}
            max={20}
            value={servings}
            onChange={(e) => setServings(e.target.value)}
          />
        </label>
        <label className="field field--inline">
          <span className="field__label">Cuisine (optional)</span>
          <input
            className="field__input"
            type="text"
            placeholder="Italian, Thai…"
            value={cuisine}
            onChange={(e) => setCuisine(e.target.value)}
          />
        </label>
      </div>

      <div className="field">
        <span className="field__label">Dietary (optional)</span>
        <div className="chips">
          {DIET_OPTIONS.map((tag) => (
            <button
              type="button"
              key={tag}
              className={`chip ${dietary.includes(tag) ? 'chip--active' : ''}`}
              onClick={() => toggleDiet(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <button className="btn btn--primary btn--block" type="submit" disabled={loading || !prompt.trim()}>
        {loading ? 'Cooking up a recipe…' : 'Generate recipe'}
      </button>
    </form>
  );
}
