# Roadmap — Personal Cookbook

**Project:** Personal cookbook app — focus on content (recipe authoring & imports)
**Horizon:** Short-term (next 1–2 months)
**Status legend:** 🚧 In progress · 📋 Planned · ✅ Done

## Goal

Build a personal cookbook where recipes can be created, imported, organized, and browsed, with a strong emphasis on content authoring and import workflows over the next 1–2 months.

## Milestones

### Milestone 1: Core Recipe Content (Weeks 1–2)
The foundation for managing recipe content.

- [ ] 📋 Recipe data model — define the core recipe schema (title, ingredients, steps, timing, servings, tags, notes)
- [ ] 📋 Recipe list view — browse all recipes with basic cards/rows
- [ ] 📋 Recipe detail view — full recipe display with sections for ingredients and instructions
- [ ] 📋 Manual recipe creation — author a new recipe from scratch

### Milestone 2: Imports & Organization (Weeks 3–4)
Get existing recipes into the cookbook and keep them organized.

- [ ] 📋 URL / web import — pull a recipe from a web page URL
- [ ] 📋 Text / paste import — paste raw recipe text and parse it into structured fields
- [ ] 📋 Tag & category management — organize recipes by tags, categories, or collections
- [ ] 📋 Search & filtering — find recipes by title, ingredient, or tag

### Milestone 3: Polish & Editing (Weeks 5–6)
Refine content handling and make the cookbook pleasant to use.

- [ ] 📋 Inline recipe editing — edit ingredients and steps without losing formatting
- [ ] 📋 Ingredient scaling — adjust servings and scale ingredient quantities
- [ ] 📋 Import cleanup — handle edge cases in parsed imports (units, amounts, missing fields)
- [ ] 📋 Empty-state & error handling — friendly messages for no recipes / failed imports

## Notes

- Priorities may be adjusted as feedback comes in; revisit this roadmap at the end of each milestone.
- Import parsing is the highest-risk area — start with a couple of common recipe formats and iterate.
- Items are intentionally scoped to the short term; longer-term ideas (meal planning, shopping lists, sharing) can be tracked in a future revision.
