import maplibregl from 'maplibre-gl';
import type { FeatureCollection, Point } from 'geojson';

export function computeBounds(collection: FeatureCollection<Point, any>): maplibregl.LngLatBounds {
  const bounds = new maplibregl.LngLatBounds();
  collection.features.forEach((feature) => {
    if (feature.geometry.type === 'Point') {
      bounds.extend(feature.geometry.coordinates as [number, number]);
    }
  });
  return bounds;
}

export function mergeCollections(collections: FeatureCollection<Point, any>[]): FeatureCollection<Point, any> {
  return {
    type: 'FeatureCollection',
    features: collections.flatMap((collection) => collection.features),
  };
}
