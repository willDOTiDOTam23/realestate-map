import React, { useEffect, useMemo, useState } from 'react';
import propertiesData from '../data/properties.json';
import poiCategories from '../data/poi-categories.json';
import appConfig from '../config/app.config.json';
import Sidebar from './components/Sidebar';
import MapView from './components/MapView';
import { geocodeProperties } from './lib/geocode';
import { fetchPOIs } from './lib/overpass';
import { findPropertyFeature } from './lib/geojson';
import type {
  AppConfig,
  POICategory,
  POIFeatureCollection,
  Property,
  PropertyFeatureCollection,
} from './types';

const propertyList = propertiesData as Property[];
const categories = poiCategories as POICategory[];
const config = appConfig as AppConfig;

const App: React.FC = () => {
  const [geocoded, setGeocoded] = useState<PropertyFeatureCollection>({
    type: 'FeatureCollection',
    features: [],
  });
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [layerVisibility, setLayerVisibility] = useState<Record<string, boolean>>(() =>
    categories.reduce((acc, category) => ({ ...acc, [category.id]: true }), {} as Record<string, boolean>),
  );
  const [poiCollections, setPoiCollections] = useState<
    Record<string, Record<string, POIFeatureCollection>>
  >({});
  const [statusMessage, setStatusMessage] = useState<string>('Geocoding properties...');

  // Geocode properties on mount
  useEffect(() => {
    geocodeProperties(propertyList, config, setStatusMessage).then((collection) => {
      setGeocoded(collection);
      if (collection.features.length > 0) {
        setSelectedPropertyId(collection.features[0].properties.property.id);
      }
      setStatusMessage('Select a property to load nearby amenities.');
    });
  }, []);

  // Fetch POIs when selection or toggles change
  useEffect(() => {
    if (!selectedPropertyId) return;
    const feature = findPropertyFeature(geocoded, selectedPropertyId);
    if (!feature) return;

    const { coordinates } = feature.geometry;
    const [lon, lat] = coordinates;

    categories.forEach((category) => {
      if (!layerVisibility[category.id]) return;
      const alreadyLoaded = poiCollections[selectedPropertyId]?.[category.id];
      if (alreadyLoaded) return;

      fetchPOIs(selectedPropertyId, category, { lat, lon }, config, setStatusMessage).then(
        (collection) => {
          if (collection) {
            setPoiCollections((prev) => ({
              ...prev,
              [selectedPropertyId]: {
                ...(prev[selectedPropertyId] ?? {}),
                [category.id]: collection,
              },
            }));
          }
        },
      );
    });
  }, [selectedPropertyId, layerVisibility, geocoded]);

  const visiblePoiLayers = useMemo(() => {
    if (!selectedPropertyId) return {};
    const layersForProperty = poiCollections[selectedPropertyId] ?? {};
    return Object.fromEntries(
      Object.entries(layersForProperty).filter(([categoryId]) => layerVisibility[categoryId]),
    );
  }, [poiCollections, selectedPropertyId, layerVisibility]);

  const handleToggleCategory = (categoryId: string) => {
    setLayerVisibility((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  return (
    <div className="app-shell">
      <Sidebar
        properties={propertyList}
        selectedPropertyId={selectedPropertyId}
        onSelect={setSelectedPropertyId}
        categories={categories}
        layerVisibility={layerVisibility}
        onToggleCategory={handleToggleCategory}
        statusMessage={statusMessage}
        config={config}
      />
      <MapView
        properties={geocoded}
        selectedPropertyId={selectedPropertyId}
        onSelectProperty={setSelectedPropertyId}
        poiLayers={visiblePoiLayers}
        layerVisibility={layerVisibility}
        categories={categories}
        config={config}
      />
    </div>
  );
};

export default App;
