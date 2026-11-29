import { useState } from 'react';
import IngredientList from './IngredientList.jsx';
import StepList from './StepList.jsx';

const DIFFICULTY_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

export default function RecipeCard({ recipe, provider, onSave, saved, saving }) {
  const baseServings = Number(recipe.servings) || 1;
  const [servings, setServings] = useState(baseServings);

  const scale = servings / baseServings;
  const clamp = (n) => Math.min(20, Math.max(1, n));

  return (
    <article className="recipe-card">
      <header className="recipe-card__header">
        <div>
          <h2 className="recipe-card__title">{recipe.title}</h2>
          {recipe.description && <p className="recipe-card__desc">{recipe.description}</p>}
        </div>
        {provider && <span className="badge badge--provider">via {provider}</span>}
      </header>

      <div className="recipe-meta">
        {recipe.cuisine && <span className="badge">{recipe.cuisine}</span>}
        <span className="badge">{DIFFICULTY_LABEL[recipe.difficulty] || recipe.difficulty}</span>
        {recipe.total_time_minutes > 0 && (
          <span className="badge">⏱ {recipe.total_time_minutes} min</span>
        )}
        {recipe.tags?.map((t) => (
          <span className="badge badge--tag" key={t}>#{t}</span>
        ))}
      </div>

      <div className="recipe-body">
        <section className="recipe-section">
          <div className="section-head">
            <h3>Ingredients</h3>
            <div className="servings">
              <span className="servings__label">Servings</span>
              <div className="stepper">
                <button
                  className="stepper__btn"
                  onClick={() => setServings((s) => clamp(s - 1))}
                  disabled={servings <= 1}
                  aria-label="Decrease servings"
                >
                  −
                </button>
                <span className="stepper__value">{servings}</span>
                <button
                  className="stepper__btn"
                  onClick={() => setServings((s) => clamp(s + 1))}
                  aria-label="Increase servings"
                >
                  +
                </button>
              </div>
            </div>
          </div>
          <IngredientList ingredients={recipe.ingredients} scale={scale} />
        </section>

        <section className="recipe-section">
          <div className="section-head">
            <h3>Method</h3>
          </div>
          <StepList steps={recipe.steps} />
        </section>

        {recipe.tips?.length > 0 && (
          <section className="recipe-section">
            <h3>Tips</h3>
            <ul className="tips">
              {recipe.tips.map((tip, i) => (
                <li key={i}>💡 {tip}</li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <footer className="recipe-card__footer">
        {saved ? (
          <span className="saved-flag">✓ Saved to your cookbook</span>
        ) : (
          <button className="btn btn--primary" onClick={() => onSave(recipe)} disabled={saving}>
            {saving ? 'Saving…' : 'Save recipe'}
          </button>
        )}
      </footer>
    </article>
  );
}
