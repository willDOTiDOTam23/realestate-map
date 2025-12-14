import React from 'react';
import type { CategoryToggleState, PoiCategory, PropertyFeature } from '../types';
import { LayerToggles } from './LayerToggles';
import { PropertyList } from './PropertyList';

interface SidebarProps {
  properties: PropertyFeature[];
  categories: PoiCategory[];
  toggles: CategoryToggleState;
  selectedPropertyId?: string;
  statusMessage?: string | null;
  onSelectProperty: (id: string) => void;
  onToggleCategory: (id: string, value: boolean) => void;
}

export function Sidebar({
  properties,
  categories,
  toggles,
  selectedPropertyId,
  statusMessage,
  onSelectProperty,
  onToggleCategory,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <header>
        <h1>Affordable Housing Amenity Map</h1>
        <p>Explore what’s nearby for five Denver properties.</p>
      </header>

      {statusMessage ? <div className="status-banner">{statusMessage}</div> : null}

      <PropertyList features={properties} selectedId={selectedPropertyId} onSelect={onSelectProperty} />

      <LayerToggles categories={categories} toggles={toggles} onToggle={onToggleCategory} />
    </aside>
  );
}
