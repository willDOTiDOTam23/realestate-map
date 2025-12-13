import React from 'react';
import type { POICategory } from '../types';

interface Props {
  categories: POICategory[];
  layerVisibility: Record<string, boolean>;
  onToggle: (categoryId: string) => void;
}

const LayerToggles: React.FC<Props> = ({ categories, layerVisibility, onToggle }) => {
  return (
    <div className="toggles">
      {categories.map((category) => (
        <div className="toggle-row" key={category.id}>
          <input
            id={`toggle-${category.id}`}
            type="checkbox"
            checked={layerVisibility[category.id] ?? true}
            onChange={() => onToggle(category.id)}
          />
          <label htmlFor={`toggle-${category.id}`}>
            {category.label}
            <span className="property-meta"> — {category.description}</span>
          </label>
        </div>
      ))}
    </div>
  );
};

export default LayerToggles;
