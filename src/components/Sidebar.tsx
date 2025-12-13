import React from 'react';
import type { Property, POICategory, AppConfig } from '../types';
import LayerToggles from './LayerToggles';

interface SidebarProps {
  properties: Property[];
  selectedPropertyId: string | null;
  onSelect: (propertyId: string) => void;
  categories: POICategory[];
  layerVisibility: Record<string, boolean>;
  onToggleCategory: (categoryId: string) => void;
  statusMessage?: string | null;
  config: AppConfig;
}

const Sidebar: React.FC<SidebarProps> = ({
  properties,
  selectedPropertyId,
  onSelect,
  categories,
  layerVisibility,
  onToggleCategory,
  statusMessage,
  config,
}) => {
  return (
    <aside className="sidebar">
      <h1>{config.appName}</h1>

      <section>
        <h2>Properties</h2>
        <ul className="property-list">
          {properties.map((property) => (
            <li key={property.id}>
              <button
                type="button"
                className={selectedPropertyId === property.id ? 'active' : ''}
                onClick={() => onSelect(property.id)}
              >
                <div>{property.name}</div>
                <div className="property-meta">
                  {property.address}, {property.city} {property.state}
                </div>
                <div className="property-meta">
                  Units: {property.units} • Built {property.yearBuilt}
                </div>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Nearby amenities</h2>
        <LayerToggles
          categories={categories}
          layerVisibility={layerVisibility}
          onToggle={onToggleCategory}
        />
      </section>

      <section className="legend">
        <div className="legend-item">
          <span className="legend-swatch" style={{ background: '#2563eb' }} />
          <span>Properties</span>
        </div>
        {categories.map((category, index) => (
          <div className="legend-item" key={category.id}>
            <span
              className="legend-swatch"
              style={{ background: `hsl(${(index * 60) % 360}, 70%, 55%)` }}
            />
            <span>{category.label}</span>
          </div>
        ))}
      </section>

      <div className="status-bar">{statusMessage}</div>

      <div className="footer">
        <div>{config.attribution.osm}</div>
        <div>{config.attribution.note}</div>
      </div>
    </aside>
  );
};

export default Sidebar;
