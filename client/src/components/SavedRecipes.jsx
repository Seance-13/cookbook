export default function SavedRecipes({ recipes, onOpen, onDelete, activeId }) {
  if (!recipes.length) {
    return (
      <div className="saved-empty">
        <p>No saved recipes yet.</p>
        <p className="muted">Generate one and hit <strong>Save recipe</strong>.</p>
      </div>
    );
  }

  return (
    <ul className="saved-list">
      {recipes.map((r) => (
        <li
          key={r.id}
          className={`saved-item ${activeId === r.id ? 'saved-item--active' : ''}`}
        >
          <button className="saved-item__open" onClick={() => onOpen(r)}>
            <span className="saved-item__title">{r.recipe?.title || r.title}</span>
            {r.recipe?.cuisine || r.cuisine ? (
              <span className="saved-item__sub">{r.recipe?.cuisine || r.cuisine}</span>
            ) : null}
          </button>
          <button
            className="saved-item__del"
            aria-label="Delete recipe"
            onClick={() => onDelete(r.id)}
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}
