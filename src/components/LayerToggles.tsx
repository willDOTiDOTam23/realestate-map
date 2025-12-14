import React from 'react';
import type { CategoryToggleState, PoiCategory } from '../types';

type Props = {
  categories: PoiCategory[];
  toggles: CategoryToggleState;
  onToggle: (id: string, value: boolean) => void;
};

export function LayerToggles({ categories, toggles, onToggle }: Props) {
  return (
    <div>
      <div className="section-title">Amenity layers</div>
      <div className="toggle-group">
        {categories.map((category) => (
          <label key={category.id}>
            <input
              type="checkbox"
              checked={toggles[category.id] ?? false}
              onChange={(e) => onToggle(category.id, e.target.checked)}
            />{' '}
            <strong>{category.label}</strong> – {category.description}
          </label>
        ))}
      </div>
    </div>
  );
}
