import type { FeatureCollection, Point, BBox } from 'geojson';
import type { PropertyFeatureCollection } from '../types';

export function computeBounds(collection: FeatureCollection<Point>): BBox | null {
  if (!collection.features.length) {
    return null;
  }

  const coords = collection.features
    .map((feature) => feature.geometry?.coordinates)
    .filter((value): value is [number, number] => Array.isArray(value))
    .reduce(
      (acc, curr) => {
        const [lon, lat] = curr;
        acc.minX = Math.min(acc.minX, lon);
        acc.maxX = Math.max(acc.maxX, lon);
        acc.minY = Math.min(acc.minY, lat);
        acc.maxY = Math.max(acc.maxY, lat);
        return acc;
      },
      { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
    );

  return [coords.minX, coords.minY, coords.maxX, coords.maxY];
}

export function findPropertyFeature(
  collection: PropertyFeatureCollection,
  propertyId: string,
) {
  return collection.features.find((feature) => feature.properties.property.id === propertyId);
}
