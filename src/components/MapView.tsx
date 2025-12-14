import React, { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl, { Map as MapLibreMap } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { FeatureCollection, Point } from 'geojson';
import type { CategoryToggleState, PoiCategory, PropertyCollection } from '../types';
import { computeBounds, mergeCollections } from '../lib/geojson';
import config from '../../config/app.config.json';

type Props = {
  properties: PropertyCollection | null;
  categories: PoiCategory[];
  categoryToggles: CategoryToggleState;
  poiCollections: FeatureCollection<Point, any>[];
  selectedPropertyId?: string;
  onSelectProperty: (id: string) => void;
  mapMessage?: string | null;
};

const categoryColors = ['#0ea5e9', '#22c55e', '#a855f7', '#f97316', '#e11d48', '#14b8a6', '#8b5cf6', '#84cc16'];

export function MapView({
  properties,
  categories,
  categoryToggles,
  poiCollections,
  selectedPropertyId,
  onSelectProperty,
  mapMessage,
}: Props) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const categoryColorMap = useMemo(() => {
    return categories.reduce<Record<string, string>>((acc, category, index) => {
      acc[category.id] = categoryColors[index % categoryColors.length];
      return acc;
    }, {});
  }, [categories]);

  const combinedPois = useMemo(() => mergeCollections(poiCollections), [poiCollections]);

  useEffect(() => {
    if (mapRef.current || !mapContainerRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: 'https://demotiles.maplibre.org/style.json',
      center: [config.defaultCenter.lng, config.defaultCenter.lat],
      zoom: config.defaultZoom,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-left');
    map.on('load', () => setMapReady(true));
    mapRef.current = map;
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !properties) return;

    const sourceId = 'properties';
    if (map.getSource(sourceId)) {
      (map.getSource(sourceId) as maplibregl.GeoJSONSource).setData(properties);
    } else {
      map.addSource(sourceId, { type: 'geojson', data: properties });
      map.addLayer({
        id: 'properties-layer',
        type: 'circle',
        source: sourceId,
        paint: {
          'circle-radius': 10,
          'circle-color': '#1d4ed8',
          'circle-stroke-width': 2,
          'circle-stroke-color': '#e0f2fe',
        },
      });
      map.addLayer({
        id: 'properties-selected',
        type: 'circle',
        source: sourceId,
        filter: ['==', ['get', 'id'], ''],
        paint: {
          'circle-radius': 14,
          'circle-color': '#1d4ed8',
          'circle-stroke-width': 3,
          'circle-stroke-color': '#fbbf24',
        },
      });
    }

    if (selectedPropertyId) {
      map.setFilter('properties-selected', ['==', ['get', 'id'], selectedPropertyId]);
    } else {
      map.setFilter('properties-selected', ['==', ['get', 'id'], '']);
    }

    if (properties.features.length) {
      const bounds = computeBounds(properties);
      if (!bounds.isEmpty()) {
        map.fitBounds(bounds, { padding: 40, duration: 600 });
      }
    }
  }, [mapReady, properties, selectedPropertyId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const handler = (event: maplibregl.MapMouseEvent & maplibregl.EventData) => {
      const feature = event.features?.[0];
      const id = feature?.properties?.id as string | undefined;
      if (id) {
        onSelectProperty(id);
        const props = feature.properties as any;
        const html = `<strong>${props.name}</strong><br/>${props.address}<br/>${props.units} units · Built ${props.yearBuilt}`;
        new maplibregl.Popup().setLngLat(event.lngLat).setHTML(html).addTo(map);
      }
    };

    map.on('click', 'properties-layer', handler);
    map.on('mouseenter', 'properties-layer', () => (map.getCanvas().style.cursor = 'pointer'));
    map.on('mouseleave', 'properties-layer', () => (map.getCanvas().style.cursor = ''));
    return () => {
      map.off('click', 'properties-layer', handler);
    };
  }, [mapReady, onSelectProperty]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const sourceId = 'poi-source';

    if (map.getSource(sourceId)) {
      (map.getSource(sourceId) as maplibregl.GeoJSONSource).setData(combinedPois);
    } else {
      map.addSource(sourceId, { type: 'geojson', data: combinedPois });
    }

    categories.forEach((category) => {
      const layerId = `poi-${category.id}`;
      const paintColor = categoryColorMap[category.id];
      if (!map.getLayer(layerId)) {
        map.addLayer({
          id: layerId,
          type: 'circle',
          source: sourceId,
          filter: ['==', ['get', 'categoryId'], category.id],
          paint: {
            'circle-radius': 7,
            'circle-color': paintColor,
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 1.5,
          },
        });
      }
      map.setLayoutProperty(layerId, 'visibility', categoryToggles[category.id] ? 'visible' : 'none');
    });
  }, [combinedPois, categories, categoryColorMap, categoryToggles, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const handler = (event: maplibregl.MapMouseEvent & maplibregl.EventData) => {
      const feature = event.features?.[0];
      if (!feature) return;
      const properties = feature.properties as any;
      const html = `<strong>${properties.name ?? 'Amenity'}</strong><br/>${properties.categoryLabel}${properties.address ? `<br/>${properties.address}` : ''}`;
      new maplibregl.Popup().setLngLat(event.lngLat).setHTML(html).addTo(map);
    };

    categories.forEach((category) => {
      const layerId = `poi-${category.id}`;
      map.on('click', layerId, handler);
      map.on('mouseenter', layerId, () => (map.getCanvas().style.cursor = 'pointer'));
      map.on('mouseleave', layerId, () => (map.getCanvas().style.cursor = ''));
    });

    return () => {
      categories.forEach((category) => {
        const layerId = `poi-${category.id}`;
        map.off('click', layerId, handler);
      });
    };
  }, [categories, mapReady]);

  return (
    <div className="map-container">
      <div ref={mapContainerRef} className="maplibregl-map" />
      <div className="legend">
        <h4>Legend</h4>
        <ul>
          <li><strong>Properties</strong> (blue circles)</li>
          {categories.map((category) => (
            <li key={category.id}>
              <span
                style={{
                  display: 'inline-block',
                  width: 12,
                  height: 12,
                  background: categoryColorMap[category.id],
                  marginRight: 6,
                }}
              />
              {category.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="attribution">
        <div>{config.attribution.osm}</div>
        <div>{config.attribution.note}</div>
      </div>
      {mapMessage ? <div className="map-message">{mapMessage}</div> : null}
    </div>
  );
}
