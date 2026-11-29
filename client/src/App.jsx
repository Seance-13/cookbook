import { useCallback, useEffect, useState } from 'react';
import RecipeForm from './components/RecipeForm.jsx';
import RecipeCard from './components/RecipeCard.jsx';
import SavedRecipes from './components/SavedRecipes.jsx';
import { generateRecipe, listRecipes, saveRecipe, deleteRecipe } from './api.js';

export default function App() {
  const [current, setCurrent] = useState(null);
  const [provider, setProvider] = useState(null);
  const [currentId, setCurrentId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState([]);

  // Theme: initialize from the value set by the inline script in index.html
  // (which reads localStorage / prefers-color-scheme before paint to avoid a flash).
  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute('data-theme') || 'light'
  );
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('cookbook-theme', theme);
    } catch {
      /* storage unavailable — ignore */
    }
  }, [theme]);
  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  const refreshSaved = useCallback(async () => {
    try {
      setSaved(await listRecipes());
    } catch {
      /* ignore — saved list is best-effort */
    }
  }, []);

  useEffect(() => {
    refreshSaved();
  }, [refreshSaved]);

  const handleGenerate = async (payload) => {
    setLoading(true);
    setError('');
    setCurrentId(null);
    try {
      const data = await generateRecipe(payload);
      setCurrent(data.recipe);
      setProvider(data.provider);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (recipe) => {
    setSaving(true);
    try {
      const item = await saveRecipe(recipe);
      setCurrentId(item.id);
      await refreshSaved();
    } catch (err) {
      setError(err.message || 'Could not save recipe.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpen = (item) => {
    setCurrent(item.recipe);
    setProvider(null);
    setCurrentId(item.id);
  };

  const handleDelete = async (id) => {
    try {
      await deleteRecipe(id);
      if (currentId === id) {
        setCurrentId(null);
        setCurrent(null);
        setProvider(null);
      }
      await refreshSaved();
    } catch (err) {
      setError(err.message || 'Could not delete recipe.');
    }
  };

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__header-inner">
          <div className="app__brand">
            <span className="app__logo">🍳</span>
            <div>
              <h1>AI Cookbook</h1>
              <p className="app__tagline">Consistently formatted recipes, with built-in timers & smart scaling.</p>
            </div>
          </div>
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>

      <main className="app__main">
        <aside className="sidebar">
          <RecipeForm onGenerate={handleGenerate} loading={loading} />
          <div className="sidebar__saved">
            <h3>Your cookbook</h3>
            <SavedRecipes
              recipes={saved}
              onOpen={handleOpen}
              onDelete={handleDelete}
              activeId={currentId}
            />
          </div>
        </aside>

        <section className="content">
          {error && <div className="alert">{error}</div>}

          {loading && (
            <div className="placeholder">
              <div className="spinner" />
              <p>Generating a perfectly formatted recipe…</p>
            </div>
          )}

          {!loading && current && (
            <RecipeCard
              recipe={current}
              provider={provider}
              onSave={handleSave}
              saved={Boolean(currentId)}
              saving={saving}
            />
          )}

          {!loading && !current && (
            <div className="placeholder placeholder--hero">
              <div className="placeholder__emoji">👩‍🍳</div>
              <h2>What are we making today?</h2>
              <p>
                Describe a dish on the left and the AI will draft a clean, structured recipe —
                complete with step-by-step timers and ingredients that scale to any serving size.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
