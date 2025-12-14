import React from 'react';
import type { PropertyFeature } from '../types';

type Props = {
  features: PropertyFeature[];
  selectedId?: string;
  onSelect: (id: string) => void;
};

export function PropertyList({ features, selectedId, onSelect }: Props) {
  return (
    <div>
      <div className="section-title">Properties</div>
      <ul className="property-list">
        {features.map((feature) => (
          <li key={feature.properties.id}>
            <button
              className={`property-card${selectedId === feature.properties.id ? ' active' : ''}`}
              onClick={() => onSelect(feature.properties.id)}
            >
              <h3>{feature.properties.name}</h3>
              <div className="meta">{feature.properties.address}</div>
              <div className="meta">
                {feature.properties.units} units · Built {feature.properties.yearBuilt} · Lot {feature.properties.lotAreaAcres} ac
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
