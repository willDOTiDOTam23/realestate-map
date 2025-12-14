import React, { useEffect, useMemo, useState } from 'react';
import propertiesData from '../data/properties.json';
import categoriesData from '../data/poi-categories.json';
import type { CategoryToggleState, PoiCollection, PoiCategory, PropertyCollection } from './types';
import { geocodeProperties } from './lib/geocode';
import { fetchPoisForCategory } from './lib/overpass';
import { MapView } from './components/MapView';
import { Sidebar } from './components/Sidebar';

const initialToggleState: CategoryToggleState = categoriesData.reduce((acc, category) => {
  acc[category.id] = true;
  return acc;
}, {} as CategoryToggleState);

function App() {
  const [geocodedProperties, setGeocodedProperties] = useState<PropertyCollection | null>(null);
  const [geocodeStatus, setGeocodeStatus] = useState<string>('Geocoding properties…');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | undefined>();
  const [categoryToggles, setCategoryToggles] = useState<CategoryToggleState>(initialToggleState);
  const [poiState, setPoiState] = useState<Record<string, Record<string, PoiCollection>>>({});
  const [mapMessage, setMapMessage] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { collection, successes, failures } = await geocodeProperties(propertiesData);
      setGeocodedProperties(collection);
      if (collection) {
        setGeocodeStatus(
          failures > 0
            ? `Located ${successes} properties; ${failures} did not geocode (showing remaining).`
            : 'Geocoding complete.',
        );
        if (!selectedPropertyId && collection.features.length) {
          setSelectedPropertyId(collection.features[0].properties.id);
        }
      } else {
        setGeocodeStatus('Geocoding failed. Centering on Denver.');
      }
    })();
  }, [selectedPropertyId]);

  const activePoiCollections: PoiCollection[] = useMemo(() => {
    if (!selectedPropertyId) return [];
    const forProperty = poiState[selectedPropertyId] ?? {};
    return Object.entries(forProperty)
      .filter(([categoryId]) => categoryToggles[categoryId])
      .map(([, collection]) => collection);
  }, [categoryToggles, poiState, selectedPropertyId]);

  const handleToggleCategory = (id: string, value: boolean) => {
    setCategoryToggles((prev) => ({ ...prev, [id]: value }));
  };

  const loadPois = async (propertyId: string, categories: PoiCategory[]) => {
    if (!geocodedProperties) return;
    const property = geocodedProperties.features.find((feature) => feature.properties.id === propertyId);
    if (!property) return;

    try {
      setMapMessage('Loading nearby amenities…');
      for (const category of categories) {
        if (!categoryToggles[category.id]) continue;
        const existing = poiState[propertyId]?.[category.id];
        if (existing) continue;
        const collection = await fetchPoisForCategory(property, category);
        if (collection) {
          setPoiState((prev) => ({
            ...prev,
            [propertyId]: {
              ...(prev[propertyId] ?? {}),
              [category.id]: collection,
            },
          }));
        }
      }
    } catch (error) {
      console.error('Failed to load POIs', error);
      setMapMessage('Unable to load amenities right now. Please try again.');
      return;
    }
    setMapMessage(null);
  };

  const handleSelectProperty = (id: string) => {
    setSelectedPropertyId(id);
    loadPois(id, categoriesData);
  };

  useEffect(() => {
    if (selectedPropertyId) {
      loadPois(selectedPropertyId, categoriesData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryToggles]);

  return (
    <div className="app-shell">
      <Sidebar
        properties={geocodedProperties?.features ?? []}
        categories={categoriesData}
        toggles={categoryToggles}
        selectedPropertyId={selectedPropertyId}
        statusMessage={geocodeStatus}
        onSelectProperty={handleSelectProperty}
        onToggleCategory={handleToggleCategory}
      />
      <MapView
        properties={geocodedProperties}
        categories={categoriesData}
        categoryToggles={categoryToggles}
        poiCollections={activePoiCollections}
        selectedPropertyId={selectedPropertyId}
        onSelectProperty={handleSelectProperty}
        mapMessage={mapMessage ?? (geocodedProperties ? null : 'Using default Denver view until geocodes load.')}
      />
    </div>
  );
}

export default App;
