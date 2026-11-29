import { formatIngredient } from '../format.js';

export default function IngredientList({ ingredients, scale }) {
  return (
    <ul className="ingredients">
      {ingredients.map((ing, i) => {
        const { quantity, name } = formatIngredient(ing, scale);
        return (
          <li className="ingredient" key={`${ing.name}-${i}`}>
            {quantity ? (
              <span className="ingredient__qty">{quantity}</span>
            ) : (
              <span className="ingredient__qty ingredient__qty--none">—</span>
            )}
            <span className="ingredient__name">{name}</span>
          </li>
        );
      })}
    </ul>
  );
}
