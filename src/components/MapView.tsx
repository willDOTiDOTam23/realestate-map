import React, { useEffect, useMemo, useRef } from 'react';
import maplibregl, { Map, Popup } from 'maplibre-gl';
import type {
  AppConfig,
  POICategory,
  POIFeatureCollection,
  PropertyFeatureCollection,
} from '../types';
import { computeBounds, findPropertyFeature } from '../lib/geojson';

interface MapViewProps {
  properties: PropertyFeatureCollection;
  selectedPropertyId: string | null;
  onSelectProperty: (propertyId: string) => void;
  poiLayers: Record<string, POIFeatureCollection>;
  layerVisibility: Record<string, boolean>;
  categories: POICategory[];
  config: AppConfig;
}

const PROPERTY_SOURCE = 'properties';

const MapView: React.FC<MapViewProps> = ({
  properties,
  selectedPropertyId,
  onSelectProperty,
  poiLayers,
  layerVisibility,
  categories,
  config,
}) => {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const popupRef = useRef<Popup | null>(null);

  const categoryColors = useMemo(
    () =>
      categories.reduce<Record<string, string>>((acc, category, index) => {
        acc[category.id] = `hsl(${(index * 60) % 360}, 70%, 55%)`;
        return acc;
      }, {}),
    [categories],
  );

  // Initialize map
  useEffect(() => {
    if (mapRef.current || !mapContainer.current) {
      return;
    }

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://demotiles.maplibre.org/style.json',
      center: [config.defaultCenter.lng, config.defaultCenter.lat],
      zoom: config.defaultZoom,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.addControl(
      new maplibregl.AttributionControl({
        compact: true,
        customAttribution: [config.attribution.osm, config.attribution.note],
      }),
      'bottom-right',
    );

    map.on('load', () => {
      map.addSource(PROPERTY_SOURCE, {
        type: 'geojson',
        data: properties,
      });

      map.addLayer({
        id: 'properties-layer',
        type: 'circle',
        source: PROPERTY_SOURCE,
        paint: {
          'circle-radius': 9,
          'circle-color': '#2563eb',
          'circle-stroke-width': 2,
          'circle-stroke-color': '#0b1f33',
        },
      });

      map.on('click', 'properties-layer', (event) => {
        const feature = event.features?.[0];
        const propertyId = feature?.properties?.property?.id ?? feature?.properties?.['property.id'];

        if (propertyId) {
          onSelectProperty(String(propertyId));
          if (feature) {
            const { coordinates } = feature.geometry as { coordinates: [number, number] };
            popupRef.current?.remove();
            const property = feature.properties.property ?? feature.properties;
            const html = `
              <div>
                <strong>${property.name}</strong><br/>
                ${property.address}<br/>
                Units: ${property.units} • Built ${property.yearBuilt}<br/>
                Rentable SF: ${property.rentableSf.toLocaleString()}
              </div>
            `;
            popupRef.current = new maplibregl.Popup({ offset: 8 })
              .setLngLat(coordinates)
              .setHTML(html)
              .addTo(map);
          }
        }
      });
    });

    mapRef.current = map;

    return () => {
      popupRef.current?.remove();
      map.remove();
    };
  }, [config, onSelectProperty, properties]);

  // Update property source data + fit bounds
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) {
      return;
    }

    const source = map.getSource(PROPERTY_SOURCE) as maplibregl.GeoJSONSource | undefined;
    if (source) {
      source.setData(properties);
    }

    const bounds = computeBounds(properties);
    if (bounds) {
      map.fitBounds(bounds, { padding: 40, maxZoom: 13, duration: 500 });
    }
  }, [properties]);

  // Zoom to selected property
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPropertyId || !properties.features.length) {
      return;
    }

    const feature = findPropertyFeature(properties, selectedPropertyId);
    const coordinates = feature?.geometry.coordinates;

    if (coordinates) {
      map.easeTo({ center: coordinates as [number, number], zoom: 14, duration: 600 });
    }
  }, [properties, selectedPropertyId]);

  // Sync POI layers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) {
      return;
    }

    categories.forEach((category) => {
      const sourceId = `poi-${category.id}`;
      const layerId = `${sourceId}-layer`;
      const data = poiLayers[category.id];
      const visible = layerVisibility[category.id] ?? true;

      if (data && map.getSource(sourceId)) {
        (map.getSource(sourceId) as maplibregl.GeoJSONSource).setData(data);
      } else if (data) {
        map.addSource(sourceId, { type: 'geojson', data });
        map.addLayer({
          id: layerId,
          type: 'circle',
          source: sourceId,
          paint: {
            'circle-radius': 6,
            'circle-color': categoryColors[category.id],
            'circle-stroke-width': 1.5,
            'circle-stroke-color': '#0b1f33',
          },
        });

        map.on('click', layerId, (event) => {
          const feature = event.features?.[0];
          if (!feature) return;
          const { coordinates } = feature.geometry as { coordinates: [number, number] };
          const { name, address } = feature.properties as { name?: string; address?: string };
          const html = `
            <div>
              <strong>${name ?? 'Amenity'}</strong><br/>
              ${category.label}<br/>
              ${address ?? 'Address not available'}
            </div>
          `;
          popupRef.current?.remove();
          popupRef.current = new maplibregl.Popup({ offset: 8 })
            .setLngLat(coordinates)
            .setHTML(html)
            .addTo(map);
        });
      }

      if (map.getLayer(layerId)) {
        map.setLayoutProperty(layerId, 'visibility', visible ? 'visible' : 'none');
      }
    });
  }, [categories, layerVisibility, poiLayers, categoryColors]);

  return <div ref={mapContainer} className="map-container" />;
};

export default MapView;
